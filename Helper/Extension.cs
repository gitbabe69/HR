using Newtonsoft.Json;
using System;
using System.Collections.Generic;

namespace Helper
{
    public static class Extension
    {
        public static bool IsValidMobileNo(this string value)
        {
            return (!string.IsNullOrEmpty(value) && value.StartsWith("9") && value.Length == 10);
        }

        public static string TransformToString(this List<int> values)
        {
            var val = string.Join(",", values);
            return val;
        }

        public static string TransformToString(this int[] values)
        {
            var val = string.Join(",", values);
            return val;
        }

        public static string TransformToString(this List<string> values)
        {
            var val = string.Join(",", values);
            return val;
        }

        public static string RepeateString(this string s, int times)
        {
            string value = string.Empty;
            for (int i = 0; i < times; i++)
            {
                value += s;
            }
            return value;
        }

        public static bool IsImageFile(this string extension)
        {
            extension = extension.ToLower();
            return extension.Contains("jpg") || extension.Contains("jpeg") || extension.Contains("png") || extension.Contains("gif");
        }
    }

    public static class DataHelper
    {
        public static string ConvertToJSON(this object model)
        {
            if (model != null)
            {
                return JsonConvert.SerializeObject(model);
            }
            return null;
        }

        public static T GetInstance<T>() where T : class
        {
            T instance = Activator.CreateInstance<T>();
            return instance;
        }
    }

    public class DbResponse
    {
        public string Message { get; set; }
        public bool HasError { get; set; }
        public object Response { get; set; }
        public string Key { get; set; }
    }

    public class ApiResponse
    {
        public string Message { get; set; }
        public bool HasError { get; set; }
        public object Response { get; set; }
        public string Key { get; set; }
        public string Value { get; set; }
    }
}
