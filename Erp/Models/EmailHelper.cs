using Hrm.Models;
using Microsoft.IdentityModel.Protocols;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Net;
using System.Net.Mail;
using System.Net.Security;
using System.Security.Cryptography.X509Certificates;
using System.Threading.Tasks;

namespace Erp.Models
{
    public class EmailHelper
    {       

        public static bool SendEmail(string to, string subject, string body, EmailSetting smtpDetail)
        {
            //var fromAddress = new MailAddress("feedback.softech.nepal@gmail.com", "support@softech2016");
            var fromAddress = new MailAddress(smtpDetail.SMTPSender, smtpDetail.SMTPSenderDisplayName);
            var toAddress = new MailAddress(to, to);
            MailMessage mailMessage = new MailMessage(fromAddress, toAddress);
            mailMessage.IsBodyHtml = true;
            mailMessage.Priority = MailPriority.High;
            mailMessage.Sender = fromAddress;
            mailMessage.To.Add(toAddress);
            mailMessage.Subject = subject;
            mailMessage.DeliveryNotificationOptions = DeliveryNotificationOptions.OnFailure;
            mailMessage.Body = body;
            Task.Factory.StartNew(() =>
            {
                bool hasSent = SendEmail(mailMessage, smtpDetail);
                return hasSent;
            });
            return true;
        }

        public static Task<bool> SendEmailAsync(string to, string subject, string body, EmailSetting smtpDetail)
        {
            //var fromAddress = new MailAddress("feedback.softech.nepal@gmail.com", "support@softech2016");
            var fromAddress = new MailAddress(smtpDetail.SMTPSender, smtpDetail.SMTPSenderDisplayName);
            var toAddress = new MailAddress(to, to);
            MailMessage mailMessage = new MailMessage(fromAddress, toAddress);
            mailMessage.IsBodyHtml = true;
            mailMessage.Priority = MailPriority.High;
            mailMessage.Sender = fromAddress;
            mailMessage.To.Add(toAddress);
            mailMessage.Subject = subject;
            mailMessage.DeliveryNotificationOptions = DeliveryNotificationOptions.OnFailure;
            mailMessage.Body = body;
            return Task.Factory.StartNew<bool>(() =>
            {
                bool hasSent = SendEmail(mailMessage, smtpDetail);
                return hasSent;
            });
        }

        public static bool SendEmail(MailMessage mailMessage, EmailSetting smtpDetail)
        {
            SmtpClient smtpClient = new SmtpClient(smtpDetail.SMTP, smtpDetail.SMTPPort);
            //smtpClient.Timeout = 300;
            smtpClient.UseDefaultCredentials = false;
            NetworkCredential credential = new NetworkCredential(smtpDetail.SMTPSender, smtpDetail.SMTPPassword);
            smtpClient.Credentials = credential;
            smtpClient.DeliveryMethod = SmtpDeliveryMethod.Network;
            smtpClient.EnableSsl = true;
            ServicePointManager.ServerCertificateValidationCallback = delegate (object obj, X509Certificate certificate, X509Chain chain, SslPolicyErrors errors)
            {
                return true;
            };
            try
            {
                smtpClient.Send(mailMessage);
                return true;
            }
            catch (Exception ex)
            {
            }
            finally
            {
                smtpClient.Dispose();
                mailMessage.Dispose();
            }
            return false;
        }
    }
}
