using ErpSystem;
using Helper;
using Helper.MultiTenancy;
using Hrm;
using Hrm.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Configuration;
using Newtonsoft.Json;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Net.Http;
using System.Threading.Tasks;

namespace Erp.Controllers
{
    //[Route("api/[controller]")]
    [ApiController]
    [AllowAnonymous]
    public class DataSyncController : ControllerBase
    {
        private readonly HrmRepo repo;
        private readonly DeviceImportRepo direpo;
        private readonly IConfiguration config;
        private readonly SessionData _sessiondata;
        private readonly TenantContext _tenant;
        public DataSyncController(HrmRepo _repo, DeviceImportRepo _direpo, IConfiguration _config)
        {
            repo = _repo;
            direpo = _direpo;
            config = _config;
        }

        [HttpGet]
        [Route("api/datasync")]
        public List<SetupOfficeDTOModel> Devices()
        {
            List<SetupOfficeDTOModel> model = new List<SetupOfficeDTOModel>();

            try
            {
                DbResponse DeviceData = (DbResponse)repo.GetOfficeDeviceForAPI();
                model = JsonConvert.DeserializeObject<List<SetupOfficeDTOModel>>(DeviceData.Response.ToString());
            }
            catch (Exception)
            {
                return new List<SetupOfficeDTOModel>();
            }

            return model;
        }

        [HttpPost]
        [Route("api/datasyncimport")]
        public DeviceAPIResponse Devicesnew([FromBody] List<LogDataBLL> model)
        {
            string message = "";
            var deviceId = model.FirstOrDefault()?.OfficeDeviceId ?? 0;

            bool status = false;
            if (model == null || !model.Any())
            {
                return new DeviceAPIResponse { Success = status, ErrorCode = 500, Message = "API: No Data Found!!!" };
            }

            if (model.Any())
            {
                model.RemoveAll(x => !int.TryParse(x.EnrollNumber, out int en));

                if (config["LogImportTool:EnableLogging"]?.ToLower() == "true")
                {
                    string path = config["LogImportTool:LogPath"];
                    string fPath = System.IO.Path.Combine(path, DateTime.Now.ToString("yyyyMMddhhmmsstt") + ".txt");

                    string json = JsonConvert.SerializeObject(model);
                    System.IO.File.WriteAllText(fPath, json);
                }
                status = direpo.SaveLogDataInAutopushLog(model,  out message, deviceId);
            }

            return new DeviceAPIResponse { Success = status, Message = message };
        }

        [HttpPost]
        [Route("api/datasync")]
        public DeviceAPIResponse Devices([FromBody] List<LogDataBLL> model)
        {
            string message = "";
            bool status = false;
            if (model == null || !model.Any())
            {
                return new DeviceAPIResponse { Success = status, ErrorCode = 500, Message = "API: No Data Found!!!" };
            }

            if (model.Any())
            {
                model.RemoveAll(x => !int.TryParse(x.EnrollNumber, out int en));

                if (config["LogImportTool:EnableLogging"]?.ToLower() == "true")
                {
                    string path = config["LogImportTool:LogPath"];
                    string fPath = System.IO.Path.Combine(path, DateTime.Now.ToString("yyyyMMddhhmmsstt") + ".txt");

                    string json = JsonConvert.SerializeObject(model);
                    System.IO.File.WriteAllText(fPath, json);
                }
                status = direpo.SaveLogDataInAutopushLog(model, out message,0);
            }

            return new DeviceAPIResponse { Success = status, Message = message };
        }
    }

    public class DeviceAPIResponse
    {
        public bool Success { get; set; }
        public string Message { get; set; }
        public int ErrorCode { get; set; }
    }
    public class SetupOfficeDTOModel
    {
        public int Id { get; set; }
        public int OfficeDeviceId { get { return Id; }}
        public Nullable<int> OfficeId { get; set; }
        public Nullable<int> LicenseNo { get; set; }
        public int DeviceType { get; set; }
        public string DeviceIp { get; set; }
        public string DeviceSerialNo { get; set; }
        public string Port { get; set; }
        public System.DateTime LastImportDateTime { get; set; }
        public int Status { get; set; }
    }
}