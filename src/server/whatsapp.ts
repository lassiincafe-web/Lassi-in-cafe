import { WHATSAPP_RECIPIENTS } from '../shared/menuData.ts';
import { buildWhatsAppClickToChatUrl } from '../shared/orderUtils.ts';
import type { NotificationRecord, OrderRecord } from '../shared/types.ts';

export interface WhatsAppConfigStatus {
  cloudApiConfigured: boolean;
  hasAccessToken: boolean;
  hasPhoneNumberId: boolean;
  hasTemplateName: boolean;
  templateName: string | null;
  mode: 'whatsapp_cloud_api' | 'click_to_chat_fallback';
  recipients: ReadonlyArray<{
    index: 1 | 2 | 3;
    label: string;
    phone: string;
  }>;
}

export function getWhatsAppConfigStatus(): WhatsAppConfigStatus {
  const accessToken = process.env['WHATSAPP_ACCESS_TOKEN']?.trim() ?? '';
  const phoneNumberId = process.env['WHATSAPP_PHONE_NUMBER_ID']?.trim() ?? '';
  const templateName = process.env['WHATSAPP_TEMPLATE_NAME']?.trim() ?? '';
  const cloudApiConfigured = Boolean(accessToken && phoneNumberId);

  return {
    cloudApiConfigured,
    hasAccessToken: Boolean(accessToken),
    hasPhoneNumberId: Boolean(phoneNumberId),
    hasTemplateName: Boolean(templateName),
    templateName: templateName || null,
    mode: cloudApiConfigured ? 'whatsapp_cloud_api' : 'click_to_chat_fallback',
    recipients: WHATSAPP_RECIPIENTS.map((r) => ({
      index: r.index,
      label: r.label,
      phone: r.phone,
    })),
  };
}

async function sendSingleCloudApiMessage(params: {
  recipientDigits: string;
  order: OrderRecord;
  accessToken: string;
  phoneNumberId: string;
  templateName: string;
  templateLang: string;
}): Promise<{ ok: boolean; messageId?: string; error?: string }> {
  const endpoint = `https://graph.facebook.com/v21.0/${encodeURIComponent(params.phoneNumberId)}/messages`;

  const body = params.templateName
    ? {
        messaging_product: 'whatsapp',
        recipient_type: 'individual',
        to: params.recipientDigits,
        type: 'template',
        template: {
          name: params.templateName,
          language: { code: params.templateLang || 'en' },
          components: [
            {
              type: 'body',
              parameters: [
                { type: 'text', text: params.order.orderId },
                { type: 'text', text: params.order.customerName },
                { type: 'text', text: params.order.customerPhone },
                { type: 'text', text: `${params.order.visitDate} ${params.order.visitTime}` },
                { type: 'text', text: params.order.seatingName },
                { type: 'text', text: `₹${params.order.grandTotal}` },
              ],
            },
          ],
        },
      }
    : {
        messaging_product: 'whatsapp',
        recipient_type: 'individual',
        to: params.recipientDigits,
        type: 'text',
        text: {
          preview_url: false,
          body: params.order.receiptText,
        },
      };

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);
  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${params.accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    const payload = (await response.json().catch(() => ({}))) as {
      messages?: Array<{ id?: string }>;
      error?: { message?: string; code?: number };
    };
    if (!response.ok) {
      return {
        ok: false,
        error: payload.error?.message ?? `WhatsApp API HTTP ${response.status}`,
      };
    }
    const messageId = payload.messages?.[0]?.id;
    return { ok: true, messageId };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Network error contacting WhatsApp Cloud API',
    };
  } finally {
    clearTimeout(timeout);
  }
}

export async function dispatchOrderNotifications(
  order: OrderRecord,
  existingRecords?: NotificationRecord[],
): Promise<NotificationRecord[]> {
  const accessToken = process.env['WHATSAPP_ACCESS_TOKEN']?.trim() ?? '';
  const phoneNumberId = process.env['WHATSAPP_PHONE_NUMBER_ID']?.trim() ?? '';
  const templateName = process.env['WHATSAPP_TEMPLATE_NAME']?.trim() ?? '';
  const templateLang = process.env['WHATSAPP_TEMPLATE_LANG']?.trim() ?? 'en';
  const nowIso = new Date().toISOString();

  if (!accessToken || !phoneNumberId) {
    return WHATSAPP_RECIPIENTS.map((r) => ({
      recipientIndex: r.index,
      recipientLabel: r.label,
      recipientPhone: r.phone,
      method: 'click_to_chat_fallback',
      status: 'fallback_click_to_chat',
      attemptCount: 1,
      lastAttemptAt: nowIso,
      clickToChatUrl: buildWhatsAppClickToChatUrl(r.digits, order.receiptText),
    }));
  }

  const results = await Promise.all(
    WHATSAPP_RECIPIENTS.map(async (recipient): Promise<NotificationRecord> => {
      const prior = existingRecords?.find((rec) => rec.recipientIndex === recipient.index);
      if (prior && (prior.status === 'sent' || prior.status === 'delivered')) {
        return prior;
      }

      const attemptCount = (prior?.attemptCount ?? 0) + 1;
      const res = await sendSingleCloudApiMessage({
        recipientDigits: recipient.digits,
        order,
        accessToken,
        phoneNumberId,
        templateName,
        templateLang,
      });

      if (res.ok) {
        return {
          recipientIndex: recipient.index,
          recipientLabel: recipient.label,
          recipientPhone: recipient.phone,
          method: 'whatsapp_cloud_api',
          status: 'sent',
          providerMessageId: res.messageId,
          attemptCount,
          lastAttemptAt: new Date().toISOString(),
          clickToChatUrl: buildWhatsAppClickToChatUrl(recipient.digits, order.receiptText),
        };
      }

      return {
        recipientIndex: recipient.index,
        recipientLabel: recipient.label,
        recipientPhone: recipient.phone,
        method: 'whatsapp_cloud_api',
        status: attemptCount < 3 ? 'retry_scheduled' : 'failed',
        attemptCount,
        lastAttemptAt: new Date().toISOString(),
        errorDetails: res.error ?? 'Unknown WhatsApp dispatch error',
        clickToChatUrl: buildWhatsAppClickToChatUrl(recipient.digits, order.receiptText),
      };
    }),
  );

  return results;
}
