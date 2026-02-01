using ErpSystem;
using Helper;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Rendering;
using Microsoft.Extensions.Configuration;
using Newtonsoft.Json;
using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.IO;
using System.Linq;
using System.Linq.Expressions;
using System.Reflection;
using System.Threading.Tasks;

namespace Erp
{
    public static class Utility
    {
       
        public static string CurrentVersion
        {
            get
            {
                return "1.2.4";
            }
        }

        public static JsonSerializerSettings JsonSetting
        {
            get
            {
                return new Newtonsoft.Json.JsonSerializerSettings();
            }
        }

        public static string CipherPassPhrage
        {
            get
            {
                return "ErpApp@#!--";
            }
        }

        public static List<SelectListItem> NoList
        {
            get
            {
                return new List<SelectListItem>();
            }
        }

        public static string ProductName
        {
            get
            {
                return "HRM";
            }
        }

        //public static string GetCompanyName
        //{
        //    get
        //    {
        //        return SessionData.CurrentOffice.Name;
        //    }
        //}

        public static string PharmacyProductName
        {
            get
            {
                return "Pharmacy Management System";
            }
        }

        public static string GetDisplayName<TModel, TProperty>(this TModel model, Expression<Func<TModel, TProperty>> expression, string pushText = null)
        {
            Type type = typeof(TModel);
            MemberExpression memberExpression = (MemberExpression)expression.Body;
            string propertyName = ((memberExpression.Member is PropertyInfo) ? memberExpression.Member.Name : null);
            DisplayAttribute attr = (DisplayAttribute)type.GetProperty(propertyName).GetCustomAttributes(typeof(DisplayAttribute), true).SingleOrDefault();

            if (attr == null)
            {
                ModelMetadataTypeAttribute metadataType = (ModelMetadataTypeAttribute)type.GetCustomAttributes(typeof(ModelMetadataTypeAttribute), true).FirstOrDefault();
                if (metadataType != null)
                {
                    var property = metadataType.MetadataType.GetProperty(propertyName);
                    if (property != null)
                    {
                        attr = (DisplayAttribute)property.GetCustomAttributes(typeof(DisplayAttribute), true).SingleOrDefault();
                    }
                }
            }

            var displayName = attr != null ? attr.Name : propertyName;
            return $"{pushText} {displayName} {pushText}".TrimStart().TrimEnd();
        }

        public static bool DeleteFile(this string fileName)
        {
            if (string.IsNullOrEmpty(fileName))
                return true;
            try
            {
                if (System.IO.File.Exists(Path.Combine(Helper.HttpHelper.ServerPath, fileName)))
                {
                    System.IO.File.Delete(Path.Combine(Helper.HttpHelper.ServerPath, fileName));
                    return true;
                }
            }
            catch
            {

            }
            return false;
        }

        //public static WebImage Resize(this WebImage img, int widthThreshold = 1360, int height = 0)
        //{
            
        //    if (img.Width > widthThreshold)
        //        img = img.Resize(widthThreshold, height == 0 ? 1020 : height, true, true);
        //    return img;
        //}

        public static string FileId
        {
            get
            {
                return Guid.NewGuid().ToString().Substring(0, 10).ToUpper();
            }
        }
        public static FInfo SaveFile(this IFormFile file, string applicationName)
        {
            FInfo model = null;
            if (file != null && file.Length > 0)
            {
                model = new FInfo
                {
                    FileId = FileId
                };
                model.Extension = Path.GetExtension(file.FileName);
                string filePath = Path.Combine(Helper.HttpHelper.ServerPath, $"wwwroot/MultiUpload/{applicationName}/Uploads/DocumentFiles/{model.FileId}{model.Extension}");
                using (var stream = new FileStream(filePath, FileMode.Create))
                {
                    file.CopyTo(stream);
                }
                model.FilePath = $"/MultiUpload/{applicationName}/Uploads/DocumentFiles/{model.FileId}{model.Extension}";

            }
            return model;
        }
        public static FInfo SaveFile(this IFormFile file)
        {
            FInfo model = null;
            if (file != null && file.Length > 0 )
            {
                model = new FInfo
                {
                    FileId = FileId
                };
                model.Extension = Path.GetExtension(file.FileName);
                string filePath = Path.Combine(Helper.HttpHelper.ServerPath, $"wwwroot/Uploads/DocumentFiles/{model.FileId}{model.Extension}");
                using (var stream = new FileStream(filePath, FileMode.Create))
                {
                    file.CopyTo(stream);
                }
                model.FilePath = $"/Uploads/DocumentFiles/{model.FileId}{model.Extension}";
                
            }
            return model;
        }
        
        public static string GetUserImage(this string path)
        {
            var _path = path ?? "/common/images/user-image.png";
            return _path;
        }

        public static bool IsIdentityServerEnabled
        {
            get
            {
                IConfiguration config = DI.Instance.Resolve<IConfiguration>();
                return config.GetSection("IdentityServer") != null && Convert.ToBoolean(config["IdentityServer:Enable"]);
            }
        }
        public static bool IsDocumentApiEnabled
        {
            get
            {
                IConfiguration config = DI.Instance.Resolve<IConfiguration>();
                return config.GetSection("documentapi") != null && Convert.ToBoolean(config["documentapi:Enable"]);
            }
        }

        public static string IdentityServerEndpoint
        {
            get
            {
                IConfiguration config = DI.Instance.Resolve<IConfiguration>();
                string endpoint = string.Empty;

                if (config.GetSection("IdentityServer") != null)
                    endpoint = config["IdentityServer:Endpoint"];

                return endpoint;
            }
        }
        public static string DisplaySettingsEmployeeInfo
        {
            get
            {
                IConfiguration config = DI.Instance.Resolve<IConfiguration>();
                string endpoint = string.Empty;

                if (config.GetSection("DisplaySettings") != null)
                    endpoint = config["DisplaySettings:EmployeeInfo"];

                return endpoint;
            }
        }
        public static string SecurityAuditId
        {
            get
            {
                IConfiguration config = DI.Instance.Resolve<IConfiguration>();
                string endpoint = string.Empty;

                if (config.GetSection("SecurityAudit") != null)
                    endpoint = config["SecurityAudit:Identity"];

                return endpoint;
            }
        }

        //public static IEnumerable<SelectListItem> GetDeviceType()
        //{
        //    return new SelectList(new[]
        //    {
        //        new {Id="1",Value="Time Watch"},
        //        new {Id="2",Value="ZK Device"}
        //    }, "Id", "Value");
        //}

    }
}
