using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using FirebaseAdmin;
using FirebaseAdmin.Messaging;
using Google.Apis.Auth.OAuth2;

namespace Notification
{
    public class NotificationService : INotificationService
    {
        public NotificationService()
        {
            if (FirebaseApp.DefaultInstance == null)
            {
                FirebaseApp.Create(new AppOptions
                {
                    Credential = GoogleCredential.FromFile("path-to-your-firebase-adminsdk.json")
                });
            }
        }

        /// <summary>
        /// Sends notification to a single device
        /// </summary>
        public async Task<string> SendToDeviceAsync(string deviceToken, string title, string body, Dictionary<string, string>? data = null)
        {
            var message = new Message
            {
                Token = deviceToken,
                Notification = new FirebaseAdmin.Messaging.Notification
                {
                    Title = title,
                    Body = body
                },
                Data = data
            };

            return await FirebaseMessaging.DefaultInstance.SendAsync(message);
        }

        /// <summary>
        /// Sends notification to multiple devices
        /// </summary>
        public async Task<string> SendToMultipleDevicesAsync(List<string> deviceTokens, string title, string body, Dictionary<string, string>? data = null)
        {
            var message = new MulticastMessage
            {
                Tokens = deviceTokens,
                Notification = new FirebaseAdmin.Messaging.Notification
                {
                    Title = title,
                    Body = body
                },
                Data = data
            };

            var response = await FirebaseMessaging.DefaultInstance.SendEachForMulticastAsync(message);
            return $"Successfully sent {response.SuccessCount} messages out of {deviceTokens.Count}";
        }

        /// <summary>
        /// Sends notification to a topic
        /// </summary>
        public async Task<string> SendToTopicAsync(string topic, string title, string body, Dictionary<string, string>? data = null)
        {
            var message = new Message
            {
                Topic = topic,
                Notification = new FirebaseAdmin.Messaging.Notification
                {
                    Title = title,
                    Body = body
                },
                Data = data
            };

            return await FirebaseMessaging.DefaultInstance.SendAsync(message);
        }

        /// <summary>
        /// Sends notification using a condition
        /// Example: "'sports' in topics || 'news' in topics"
        /// </summary>
        public async Task<string> SendToConditionAsync(string condition, string title, string body, Dictionary<string, string>? data = null)
        {
            var message = new Message
            {
                Condition = condition,
                Notification = new FirebaseAdmin.Messaging.Notification
                {
                    Title = title,
                    Body = body
                },
                Data = data
            };

            return await FirebaseMessaging.DefaultInstance.SendAsync(message);
        }
    }
}
