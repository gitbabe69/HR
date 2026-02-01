using Hrm.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Configuration;
using Newtonsoft.Json;
using Newtonsoft.Json.Linq;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Net.Http;
using System.Text;
using System.Threading.Tasks;

namespace Erp.Areas.Hrm.Controllers
{
    [Area("hrm")]
   
    public class DeviceApiController : Controller
    {
        private readonly HttpClient _httpClient;
        string HostOfficeurl = string.Empty;
        public DeviceApiController(HttpClient httpClient, IConfiguration configuration)
        {
            HostOfficeurl = configuration.GetValue<string>("AutoPush:OfficeUrl");
            _httpClient = httpClient;
        }

        [HttpPost]
        public async Task<IActionResult> SendDevice([FromForm] OfficeDevice device)
        {
            if (device == null)
                return BadRequest("Device model is null");

            using (var client = new HttpClient())
            {
                client.BaseAddress = new Uri("https://localhost:44336/");

                using (var formData = new MultipartFormDataContent())
                {
                    //formData.Add(new StringContent(device.Id.ToString()), "id");
                    //formData.Add(new StringContent(device.OfficeId.ToString()), "officeId");
                    //formData.Add(new StringContent(device.LicenseNo.ToString()), "licenseNo");
                    //formData.Add(new StringContent(device.DeviceType.ToString()), "deviceType");
                    formData.Add(new StringContent(device.DeviceSerialNo), "deviceSerialNo");
                    //formData.Add(new StringContent(device.OfficeName), "OfficeName");
                    formData.Add(new StringContent(HostOfficeurl), "DeviceOfficeUrl");
                    formData.Add(new StringContent(device.Remarks), "remarks");

                    var response = await client.PostAsync("api/Api/PostOffDeviceAP", formData);

                    if (response.IsSuccessStatusCode)
                        return Ok(await response.Content.ReadAsStringAsync());
                    else
                        return StatusCode((int)response.StatusCode, await response.Content.ReadAsStringAsync());
                }
            }
        }

      


    }
}
