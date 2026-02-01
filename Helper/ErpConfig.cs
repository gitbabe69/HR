using Helper.MultiTenancy;
using Microsoft.Extensions.Configuration;
using System;

namespace Helper
{
    public class AppConfig
    {
        private readonly IConfiguration _config;
        private readonly TenantContext _tenant;
        public AppConfig(IConfiguration config, TenantContext tenant)
        {
            _config = config;
            _tenant = tenant;
        }

        public bool EnableSSL
        {
            get
            {
                return _config.GetSection("AppSettings").GetSection("EnableSSL") != null;
            }
        }

        public string GetValue(string key)
        {
            return _config.GetSection("AppSettings").GetSection(key).Value;
        }

        public bool IsMultiTenancy
        {
            get
            {
                return _config["UseMultiTenancy"] != null && _config["UseMultiTenancy"].ToLower() == "true";
            }
        }
        public bool IsDocumentApiEnabled
        {
            get
            {
                if (IsMultiTenancy) return _tenant.DcoumentApiEnable;

                return _config.GetSection("documentapi") != null && Convert.ToBoolean(_config["documentapi:Enable"]);
            }
        }

        public bool PISVersionEnable
        {
            get
            {
                if (IsMultiTenancy) return _tenant.PISVersionEnable;

                return _config.GetSection("PISVersion") != null && Convert.ToBoolean(_config["PISVersion:Enable"]);
            }
        }



    }
}
