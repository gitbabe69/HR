using Newtonsoft.Json;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Net;
using System.Text;
using System.Web;

namespace Helper
{
    public class APIHelper
    {
        public static System.Net.WebRequest MakeRequest(string method, string url, object data)
        {
            if (method == "GET")
            {
                {
                    url = $"{url}?{(GetQueryString(data))}";
                }
            }

            System.Net.HttpWebRequest request = System.Net.WebRequest.CreateHttp(url);
            request.UserAgent = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/94.0.4606.81 Safari/537.36";
            request.Method = method;

            if (method == "POST")
            {
                request.ContentType = "application/json";
                string json = JsonConvert.SerializeObject(data);
                byte[] bytes = System.Text.Encoding.UTF8.GetBytes(json);
                request.ContentLength = bytes.Length;
                using (System.IO.Stream stream = request.GetRequestStream())
                {
                    stream.Write(bytes, 0, bytes.Length);
                    stream.Close();
                }
            }

            return request;
        }

        public static string GetQueryString(object obj)
        {
            var properties = from p in obj.GetType().GetProperties()
                             where p.GetValue(obj, null) != null
                             select p.Name + "=" + HttpUtility.UrlEncode(p.GetValue(obj, null).ToString());
            return String.Join("&", properties.ToArray());
        }
    }
}
