import {
  AbstractPaymentProvider,
  PaymentProviderError,
  PaymentSessionStatus,
  PaymentProviderSessionResponse,
} from '@medusajs/framework/utils'
import crypto from 'crypto'

interface KaspiOptions {
  merchantId: string
  secretKey: string
  testMode: boolean
}

interface KaspiPaymentData {
  kaspi_order_id?: string
  payment_url?: string
  amount?: number
  status?: string
}

/**
 * Kaspi Payment Provider
 * 
 * Интеграция с Kaspi.kz для приёма платежей
 * Документация: https://kaspi.kz/merchantcabinet
 */
class KaspiPaymentService extends AbstractPaymentProvider<KaspiOptions> {
  static identifier = 'kaspi'

  private merchantId: string
  private secretKey: string
  private testMode: boolean
  private baseUrl: string

  constructor(container: any, options: KaspiOptions) {
    super(container, options)
    
    this.merchantId = options.merchantId
    this.secretKey = options.secretKey
    this.testMode = options.testMode ?? true
    this.baseUrl = this.testMode 
      ? 'https://testnew.kaspi.kz/epay/api' 
      : 'https://epay.kaspi.kz/api'
  }

  /**
   * Инициализация платежа
   */
  async initiatePayment(
    context: any
  ): Promise<PaymentProviderError | PaymentProviderSessionResponse> {
    const { amount, currency_code, resource_id, customer } = context

    try {
      // Генерируем уникальный ID заказа для Kaspi
      const kaspiOrderId = `ORDER-${resource_id}-${Date.now()}`
      
      // Формируем подпись
      const signature = this.generateSignature({
        orderId: kaspiOrderId,
        amount: amount,
        currency: currency_code,
      })

      // В реальной интеграции здесь будет вызов Kaspi API
      // Сейчас возвращаем заглушку для демонстрации структуры
      const paymentUrl = `${this.baseUrl}/payment?` + new URLSearchParams({
        merchant_id: this.merchantId,
        order_id: kaspiOrderId,
        amount: String(amount),
        currency: currency_code || 'KZT',
        description: `Заказ #${resource_id}`,
        signature: signature,
        return_url: `${process.env.STORE_CORS}/checkout/complete`,
        callback_url: `${process.env.MEDUSA_BACKEND_URL}/hooks/kaspi/callback`,
      }).toString()

      return {
        data: {
          kaspi_order_id: kaspiOrderId,
          payment_url: paymentUrl,
          amount: amount,
          status: 'pending',
        } as KaspiPaymentData,
      }
    } catch (error: any) {
      return {
        error: error.message,
        code: 'kaspi_init_error',
        detail: error,
      }
    }
  }

  /**
   * Авторизация платежа (проверка статуса)
   */
  async authorizePayment(
    paymentSessionData: KaspiPaymentData
  ): Promise<{ status: PaymentSessionStatus; data: KaspiPaymentData }> {
    try {
      // В реальной интеграции здесь запрос статуса к Kaspi API
      // const status = await this.checkPaymentStatus(paymentSessionData.kaspi_order_id)
      
      // Заглушка для демонстрации
      const status = paymentSessionData.status

      if (status === 'paid' || status === 'authorized') {
        return {
          status: PaymentSessionStatus.AUTHORIZED,
          data: { ...paymentSessionData, status: 'authorized' },
        }
      }

      if (status === 'cancelled' || status === 'failed') {
        return {
          status: PaymentSessionStatus.CANCELED,
          data: { ...paymentSessionData, status: 'cancelled' },
        }
      }

      return {
        status: PaymentSessionStatus.PENDING,
        data: paymentSessionData,
      }
    } catch (error: any) {
      return {
        status: PaymentSessionStatus.ERROR,
        data: { ...paymentSessionData, status: 'error' },
      }
    }
  }

  /**
   * Захват средств
   */
  async capturePayment(
    paymentSessionData: KaspiPaymentData
  ): Promise<PaymentProviderError | KaspiPaymentData> {
    // Kaspi обычно сразу захватывает при оплате
    return {
      ...paymentSessionData,
      status: 'captured',
    }
  }

  /**
   * Возврат средств
   */
  async refundPayment(
    paymentSessionData: KaspiPaymentData,
    refundAmount: number
  ): Promise<PaymentProviderError | KaspiPaymentData> {
    try {
      // В реальной интеграции - вызов Kaspi API для возврата
      // await this.kaspiRefund(paymentSessionData.kaspi_order_id, refundAmount)

      return {
        ...paymentSessionData,
        status: 'refunded',
      }
    } catch (error: any) {
      return {
        error: error.message,
        code: 'kaspi_refund_error',
        detail: error,
      }
    }
  }

  /**
   * Отмена платежа
   */
  async cancelPayment(
    paymentSessionData: KaspiPaymentData
  ): Promise<PaymentProviderError | KaspiPaymentData> {
    try {
      // В реальной интеграции - вызов Kaspi API для отмены
      return {
        ...paymentSessionData,
        status: 'cancelled',
      }
    } catch (error: any) {
      return {
        error: error.message,
        code: 'kaspi_cancel_error',
        detail: error,
      }
    }
  }

  /**
   * Удаление платёжной сессии
   */
  async deletePayment(
    paymentSessionData: KaspiPaymentData
  ): Promise<PaymentProviderError | KaspiPaymentData> {
    return paymentSessionData
  }

  /**
   * Получение статуса платежа
   */
  async getPaymentStatus(
    paymentSessionData: KaspiPaymentData
  ): Promise<PaymentSessionStatus> {
    const status = paymentSessionData.status

    switch (status) {
      case 'paid':
      case 'authorized':
      case 'captured':
        return PaymentSessionStatus.AUTHORIZED
      case 'pending':
        return PaymentSessionStatus.PENDING
      case 'cancelled':
      case 'failed':
        return PaymentSessionStatus.CANCELED
      default:
        return PaymentSessionStatus.PENDING
    }
  }

  /**
   * Обновление данных платежа
   */
  async updatePayment(
    context: any
  ): Promise<PaymentProviderError | PaymentProviderSessionResponse> {
    return { data: context.data }
  }

  /**
   * Получение данных для Webhook
   */
  async getWebhookActionAndData(
    webhookData: any
  ): Promise<{ action: string; data: any }> {
    const { order_id, status, signature } = webhookData

    // Проверяем подпись
    if (!this.verifySignature(webhookData, signature)) {
      throw new Error('Invalid signature')
    }

    let action = 'not_supported'
    
    if (status === 'paid') {
      action = 'authorized'
    } else if (status === 'cancelled' || status === 'failed') {
      action = 'failed'
    }

    return {
      action,
      data: {
        kaspi_order_id: order_id,
        status,
      },
    }
  }

  /**
   * Генерация подписи для запроса
   */
  private generateSignature(data: {
    orderId: string
    amount: number
    currency: string
  }): string {
    const signString = `${this.merchantId}:${data.orderId}:${data.amount}:${data.currency}`
    return crypto
      .createHmac('sha256', this.secretKey)
      .update(signString)
      .digest('hex')
  }

  /**
   * Проверка подписи от Kaspi
   */
  private verifySignature(data: any, signature: string): boolean {
    const expectedSignature = this.generateSignature({
      orderId: data.order_id,
      amount: data.amount,
      currency: data.currency || 'KZT',
    })
    return expectedSignature === signature
  }
}

export default KaspiPaymentService


