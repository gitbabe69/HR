using Helper;
using System;
using System.Collections.Generic;
using System.IO;
using System.Net;
using System.Net.Mail;
using System.Net.Mime;
using System.Threading.Tasks;

namespace ErpSystem
{
    public class NotificationService
    {
        private AppConfig _config;
        public NotificationService(AppConfig config)
        {
            _config = config;
        }

        public string SendEmail(string to, string subject, string body, bool formattedBody = true, List<Tuple<string, byte[]>> buffer = null)
        {
            var smtp = new Smtp();
            string result = string.Empty;
            try
            {
                string footer = "This e-mail is confidential and it is intended only for the addressees. Any review, dissemination, distribution, or copying of this message by persons or entities other than the intended recipient is prohibited. If you have received this e-mail in error, kindly notify us immediately by telephone or e-mail and delete the message from your system. The sender does not accept liability for any errors or omissions in the contents of this message which may arise as a result of the e-mail transmission.";
                string note = "Please do not reply to this email address.";
                string htmlBody = $"<html><body><div style='border:30px solid #ccc; border-radius:14px; padding:10px;'><p style='margin:0; font-size:22px;'>{subject}</p><p>{body}</p><hr style='margin:0;'/><p style='color:#148ecd;font-size:14px;'>{note}</p><p style='font-size:10px;'>{footer}</p></div></body></html>";
                AlternateView view = AlternateView.CreateAlternateViewFromString(htmlBody, null, MediaTypeNames.Text.Html);

                var fromAddress = new MailAddress(smtp.SMTPSender, smtp.SMTPSenderDisplayName);
                var toAddress = new MailAddress(to, to);
                MailMessage mailMessage = new MailMessage(fromAddress, toAddress)
                {
                    IsBodyHtml = true,
                    Priority = MailPriority.High,
                    Sender = fromAddress
                };
                mailMessage.To.Add(toAddress);
                mailMessage.Subject = subject;

                if (formattedBody)
                {
                    mailMessage.AlternateViews.Add(view);
                }
                else
                {
                    mailMessage.Body = body;
                }

                Task.Factory.StartNew(() =>
                {
                    SmtpClient smtpClient = new SmtpClient(smtp.SMTP, smtp.SMTPPort)
                    {
                        UseDefaultCredentials = false
                    };
                    NetworkCredential credential = new NetworkCredential(smtp.SMTPSender, smtp.SMTPPassword);
                    smtpClient.Credentials = credential;
                    smtpClient.DeliveryMethod = SmtpDeliveryMethod.Network;
                    smtpClient.EnableSsl = _config.EnableSSL;
                    if (buffer != null)
                    {
                        foreach (var item in buffer)
                        {
                            var stream = new MemoryStream(item.Item2);
                            mailMessage.Attachments.Add(new Attachment(stream, item.Item1));
                        }
                    }
                    smtpClient.Send(mailMessage);
                    smtpClient.Dispose();
                    mailMessage.Dispose();
                    return "success";
                });
            }
            catch (Exception ex)
            {
                result = "Error!!! " + ex.Message;
            }
            return result;
        }
    }

    class Smtp
    {
        public string SMTP { get; set; } = "smtp-relay.brevo.com";
        public string SMTPSender { get; set; } = "feedback.softech.nepal@gmail.com";
        public string SMTPSenderDisplayName { get; set; } = "HRM";
        public int SMTPPort { get; set; } = 587;
        public string SMTPPassword { get; set; } = "asV0SFKqgmMhLOXY";

        public Smtp GetSmtp
        {
            get
            {
                return this;
            }
        }
    }
}
