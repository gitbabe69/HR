using Helper;
using Hrm;
using Hrm.Models;
using System;
using System.Collections.Generic;
using System.Collections.Specialized;
using System.Linq;
using System.Net;
using System.Text;
using System.Threading.Tasks;


namespace Erp.Models
{
    public class SMSHelper
    {
        private HrmRepo config;
        public SMSHelper(HrmRepo config)
        {
            this.config = config;
        }
        public void SendSMS(string to, string text)
        {
            //var config = SMSHelper.Config;
            Task.Factory.StartNew(() =>
            {
                using (var client = new WebClient())
                {
                    var values = new NameValueCollection();

                    var parameterTemp = config.GetSMSConfig().ParameterTemplate;
                    parameterTemp = parameterTemp.Replace("{Username}", config.GetSMSConfig().UserName).Replace("{Password}", config.GetSMSConfig().Password).
                            Replace("{Token}", config.GetSMSConfig().Token).Replace("{To}", to).Replace("{From}", config.GetSMSConfig().From).Replace("{Text}", text);

                    string[] parameter = parameterTemp.Split("&");

                    for (int i = 0; i < parameter.Length; i++)
                    {
                        var value = parameter[i].Split("=");
                        values[value[0]] = value[1];
                    }
                    //if (!string.IsNullOrEmpty(config.From))
                    //    values["from"] = config.From;
                    //if (!string.IsNullOrEmpty(config.UserName))
                    //    values["username"] = config.UserName;
                    //if (!string.IsNullOrEmpty(config.Password))
                    //    values["password"] = config.Password;
                    //if (!string.IsNullOrEmpty(config.Token))
                    //    values["token"] = config.Token;

                    //values["to"] = to;
                    //values["text"] = text;
                    //values["type"] = "1";
                    var response = client.UploadValues(config.GetSMSConfig().URL, "POST", values);
                    var responseText = Encoding.Default.GetString(response);
                }
            });
        }
    
        public  string TestSMS(string to, string text)
        {
            //var config = SMSHelper.Config;
            using (var client = new WebClient())
            {
                var values = new NameValueCollection();

                var parameterTemp = config.GetSMSConfig().ParameterTemplate;
                parameterTemp = parameterTemp.Replace("{Username}", config.GetSMSConfig().UserName).Replace("{Password}", config.GetSMSConfig().Password).
                        Replace("{Token}", config.GetSMSConfig().Token).Replace("{To}", to).Replace("{From}", config.GetSMSConfig().From).Replace("{Text}", text);

                string[] parameter = parameterTemp.Split("&");

                for (int i = 0; i < parameter.Length; i++)
                {
                    var value = parameter[i].Split("=");
                    values[value[0]] = value[1];
                }
                //if (!string.IsNullOrEmpty(config.From))
                //    values["from"] = config.From;
                //if (!string.IsNullOrEmpty(config.UserName))
                //    values["username"] = config.UserName;
                //if (!string.IsNullOrEmpty(config.Password))
                //    values["password"] = config.Password;
                //if (!string.IsNullOrEmpty(config.Token))
                //    values["token"] = config.Token;

                //values["to"] = to;
                //values["text"] = text;
                //values["type"] = "1";
                var response = client.UploadValues(config.GetSMSConfig().URL, "POST", values);
                var responseText = Encoding.Default.GetString(response);
                return responseText;
            }
        }

        public  Task<bool> SendSMSAsync(string to, string text)
        {
            
            return Task.Factory.StartNew<bool>(() =>
            {
                try
                {
                    using (var client = new WebClient())
                    {
                        var values = new NameValueCollection();

                        var parameterTemp = config.GetSMSConfig().ParameterTemplate;
                        parameterTemp = parameterTemp.Replace("{Username}", config.GetSMSConfig().UserName).Replace("{Password}", config.GetSMSConfig().Password).
                                Replace("{Token}", config.GetSMSConfig().Token).Replace("{To}", to).Replace("{From}", config.GetSMSConfig().From).Replace("{Text}", text);

                        string[] parameter = parameterTemp.Split("&");

                        for (int i = 0; i < parameter.Length; i++)
                        {
                            var value = parameter[i].Split("=");
                            values[value[0]] = value[1];

                        }
                        //if (!string.IsNullOrEmpty(config.From))
                        //    values["from"] = config.From;
                        //values["to"] = to;
                        //if (!string.IsNullOrEmpty(config.UserName))
                        //    values["username"] = config.UserName;
                        //if (!string.IsNullOrEmpty(config.Password))
                        //    values["password"] = config.Password;
                        //if (!string.IsNullOrEmpty(config.Token))
                        //    values["token"] = config.Token;

                        //values["text"] = text;
                        //values["type"] = "1";
                        var response = client.UploadValues(config.GetSMSConfig().URL, "POST", values);
                        var responseText = Encoding.Default.GetString(response);
                        return true;
                    }
                }
                catch (Exception ex)
                {
                }
                return false;
            });
        }

        //public static SmsSetting Config
        //{
        //    get
        //    {
        //        return DI.Instance.Resolve<HrmRepo>().GetSMSConfig();
        //    }
        //}
    }


}
