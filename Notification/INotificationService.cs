using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Notification
{
    public interface INotificationService
    {
        Task<string> SendToDeviceAsync(string deviceToken, string title, string body, Dictionary<string, string>? data = null);
        Task<string> SendToMultipleDevicesAsync(List<string> deviceTokens, string title, string body, Dictionary<string, string>? data = null);
        Task<string> SendToTopicAsync(string topic, string title, string body, Dictionary<string, string>? data = null);
        Task<string> SendToConditionAsync(string condition, string title, string body, Dictionary<string, string>? data = null);
    }
}
