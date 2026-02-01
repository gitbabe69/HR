using Helper;
using Hrm.Models;
using Microsoft.Extensions.Configuration;
using Newtonsoft.Json;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Net.Http;
using System.Threading;
using System.Threading.Tasks;

namespace Erp.IdentityServer
{
    public class IdentityServerHelper
    {
        public static void SaveEmployee(Employee model)
        {
            IdentityServerBaseModel req = new IdentityServerBaseModel
            {
                Event = "Employee.Save",
                Data = model
            };

            SendRequest(req);
        }

        public static void UpdateEmployeeOffice(EmployeeOffice model)
        {
            IdentityServerBaseModel req = new IdentityServerBaseModel
            {
                Event = "Employee.UpdateOffice",
                Data = model
            };

            SendRequest(req);
        }

        public static void SaveOffice(Office model)
        {
            IdentityServerBaseModel req = new IdentityServerBaseModel
            {
                Event = "Office.Save",
                Data = model
            };

            SendRequest(req);
        }

        public static void SaveDepartment(Department model)
        {
            IdentityServerBaseModel req = new IdentityServerBaseModel
            {
                Event = "Department.Save",
                Data = model
            };

            SendRequest(req);
        }

        public static void SaveDesignation(Designation model)
        {
            IdentityServerBaseModel req = new IdentityServerBaseModel
            {
                Event = "Designation.Save",
                Data = model
            };

            SendRequest(req);
        }

        private static void SendRequest(IdentityServerBaseModel data)
        {
            IConfiguration config = DI.Instance.Resolve<IConfiguration>();
            string endpoint = string.Empty;

            if (config.GetSection("IdentityServer") != null)
                endpoint = config["IdentityServer:APIURL"];

            Task.Factory.StartNew(() =>
            {
                using (HttpClient client = new HttpClient())
                {
                    using (var content = new StringContent(JsonConvert.SerializeObject(data), System.Text.Encoding.UTF8, "application/json"))
                    {
                        var resp = client.PostAsync(endpoint + "/api/identityserver", content).Result;
                    }
                }
            });
        }
    }
}
