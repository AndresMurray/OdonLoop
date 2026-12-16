import logging
from datetime import date
from html import escape

from django.core.mail import EmailMessage
from django.conf import settings

logger = logging.getLogger(__name__)

# Paleta del rediseño (misma que el frontend)
TINTA = '#16202a'
TINTA_2 = '#3b4651'
TINTA_3 = '#5b6672'
LINEA = '#e3e6ea'
FONDO = '#f4f5f7'
SUPERFICIE = '#ffffff'
SUTIL = '#f8f9fa'
ACENTO = '#0e5e6f'
FUENTE = "'IBM Plex Sans',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif"
FUENTE_MONO = "'IBM Plex Mono',SFMono-Regular,Menlo,Consolas,'Liberation Mono',monospace"


def construir_html_email(subject, title, body_paragraphs, button_text=None, button_url=None):
    """
    Arma el HTML del correo con la estética de OdonLoop.

    Todo el texto se escapa: los párrafos son texto plano (pueden incluir
    nombres que escribió un paciente en la reserva pública).
    """
    body_html = ""
    in_list = False

    for p in body_paragraphs:
        p = p.strip()
        if not p:
            continue

        # Viñetas
        if p.startswith('•') or p.startswith('-'):
            if not in_list:
                body_html += f'<ul style="margin:0 0 16px 0;padding-left:20px;color:{TINTA_2};font-size:15px;line-height:1.6;">'
                in_list = True
            body_html += f'<li style="margin-bottom:6px;">{escape(p[1:].strip())}</li>'
            continue

        if in_list:
            body_html += '</ul>'
            in_list = False

        # Código de verificación (número de 4 dígitos o más)
        if p.isdigit() and len(p) >= 4:
            body_html += (
                f'<div style="margin:20px 0;padding:16px;text-align:center;background-color:{SUTIL};'
                f'border:1px solid {LINEA};border-radius:6px;font-family:{FUENTE_MONO};font-size:28px;'
                f'font-weight:500;letter-spacing:8px;color:{TINTA};">{escape(p)}</div>'
            )
        else:
            body_html += f'<p style="margin:0 0 16px 0;font-size:15px;line-height:1.6;color:{TINTA_2};">{escape(p)}</p>'

    if in_list:
        body_html += '</ul>'

    button_html = ""
    if button_text and button_url:
        button_html = f"""
        <table border="0" cellpadding="0" cellspacing="0" role="presentation" style="margin:8px 0 8px 0;">
          <tr>
            <td style="border-radius:6px;background-color:{ACENTO};">
              <a href="{escape(button_url, quote=True)}" target="_blank" style="display:inline-block;padding:11px 22px;font-family:{FUENTE};font-size:15px;font-weight:500;color:#ffffff;text-decoration:none;border-radius:6px;">{escape(button_text)}</a>
            </td>
          </tr>
        </table>
        <p style="margin:12px 0 0 0;font-size:12px;line-height:1.5;color:{TINTA_3};">
          Si el botón no funciona, copiá este enlace en tu navegador:<br>
          <a href="{escape(button_url, quote=True)}" target="_blank" style="color:{ACENTO};word-break:break-all;">{escape(button_url)}</a>
        </p>
        """

    return f"""<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="color-scheme" content="light">
  <meta name="supported-color-schemes" content="light">
  <title>{escape(subject)}</title>
</head>
<body style="margin:0;padding:0;background-color:{FONDO};font-family:{FUENTE};color:{TINTA};">
  <table border="0" cellpadding="0" cellspacing="0" width="100%" role="presentation" style="background-color:{FONDO};">
    <tr>
      <td align="center" style="padding:32px 12px;">
        <table border="0" cellpadding="0" cellspacing="0" width="100%" role="presentation" style="max-width:560px;">
          <!-- Marca -->
          <tr>
            <td style="padding:0 4px 16px 4px;">
              <table border="0" cellpadding="0" cellspacing="0" role="presentation">
                <tr>
                  <td width="26" height="26" align="center" valign="middle" style="width:26px;height:26px;background-color:{ACENTO};border-radius:6px;font-family:{FUENTE};font-size:14px;font-weight:600;line-height:26px;color:#ffffff;">O</td>
                  <td style="padding-left:8px;font-family:{FUENTE};font-size:16px;font-weight:600;color:{TINTA};">OdonLoop</td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Contenido -->
          <tr>
            <td style="background-color:{SUPERFICIE};border:1px solid {LINEA};border-radius:8px;padding:28px 28px 24px 28px;">
              <h1 style="margin:0 0 16px 0;font-family:{FUENTE};font-size:20px;font-weight:600;line-height:1.3;color:{TINTA};">{escape(title)}</h1>
              {body_html}
              {button_html}
            </td>
          </tr>

          <!-- Pie -->
          <tr>
            <td style="padding:16px 4px 0 4px;font-size:12px;line-height:1.5;color:{TINTA_3};">
              <p style="margin:0 0 4px 0;">Este es un mensaje automático de OdonLoop.</p>
              <p style="margin:0;">© {date.today().year} OdonLoop</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
"""


def send_html_email(subject, recipient_list, title, body_paragraphs, button_text=None, button_url=None, reply_to=None):
    """
    Envía un correo con el diseño HTML de OdonLoop.

    :param subject: Asunto del correo.
    :param recipient_list: Lista de destinatarios (emails).
    :param title: Título principal dentro del cuerpo del mail.
    :param body_paragraphs: Lista de párrafos o viñetas (que inicien con • o -). Texto plano.
    :param button_text: Texto opcional para un botón de acción destacado.
    :param button_url: URL opcional para el botón de acción.
    :param reply_to: Opcional, lista de direcciones para responder.
    """
    html_content = construir_html_email(subject, title, body_paragraphs, button_text, button_url)

    try:
        email_msg = EmailMessage(
            subject=subject,
            body=html_content,
            from_email=settings.DEFAULT_FROM_EMAIL,
            to=recipient_list,
            reply_to=reply_to or [getattr(settings, 'DEFAULT_REPLY_TO_EMAIL', settings.DEFAULT_FROM_EMAIL)]
        )
        email_msg.content_subtype = "html"
        email_msg.send(fail_silently=False)
        logger.info(f"Email HTML '{subject}' enviado con éxito a {recipient_list}")
        return True
    except Exception as e:
        logger.error(f"Error al enviar email HTML '{subject}' a {recipient_list}: {str(e)}")
        raise e
