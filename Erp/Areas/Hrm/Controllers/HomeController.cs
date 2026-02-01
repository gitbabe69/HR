using DocumentFormat.OpenXml.Office2010.ExcelAc;
using Erp.Hubs;
using Erp.Models;
using ErpSystem;
using Helper;
using Helper.MultiTenancy;
using Hrm;
using Hrm.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.SignalR;
using Microsoft.Extensions.Configuration;
using Newtonsoft.Json;
using System;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Net;

namespace Erp.Areas.Hrm.Controllers
{
    [Area("hrm")]
    [Authorize]
    [Authorize(Policy = "hrm-office")]
    [Authorize(Policy = "hrm-user")]
    public class HomeController : BaseController
    {
        private IHubContext<NotificationHub> hubContext { get; set; }
        private readonly HrmRepo repo;
        private readonly IConfiguration configuration;
        private readonly SessionData _sessionData;
        private readonly TenantContext _tenant;
        public HomeController(IHubContext<NotificationHub> _hubContext, HrmRepo _repo, IConfiguration _configuration,
            SessionData sessionData,
            HrmUtility permissionUtility, TenantContext tenant
            ) :base(sessionData, permissionUtility, tenant )
        {
            this.hubContext = _hubContext;
            repo = _repo;
            this.configuration = _configuration;
            _sessionData = sessionData;
            _tenant = tenant;
        }

        public IActionResult Index()
        {
            return View();
        }

        public IActionResult Test()
        {
            //List<string> numbers = new List<string>() { "9860788357", "9805430291", "" };
            //var numStr = string.Join(',',numbers.Where(x => !string.IsNullOrEmpty(x)).ToList());


            //SMSHelper.SendSMS(numStr, "HELLO USER");
            //return View();
            var employeeId = _sessionData.CurrentUser.Id;
            var date = DateHelper.GetMiti(DateTime.Now).Split('/');
            int year = Convert.ToInt32(date[0]);
            int month = Convert.ToInt32(date[1]);
            int day = Convert.ToInt32(date[2]);
            var dateFrom = Convert.ToDateTime(DateHelper.GetDate(year, month, 1));
            var dateTo = Convert.ToDateTime(DateHelper.GetDate(year, month, day));
            return Ok(repo.testobj(dateFrom, dateTo, employeeId));
        }

        public IActionResult UnAuthorized()
        {
            //hubContext.Clients.All.SendAsync("ReceiveMessage", "aayo hai");
            return PartialView();
        }

        #region Notification
        public IActionResult GetNotificationCount()
        {
            return Ok(repo.GetNotificationCount(_sessionData.CurrentUser.Id));
        }
        public IActionResult GetUnreadNotification()
        {
            return Ok(repo.GetUnreadNotification(_sessionData.CurrentUser.Id));
        }
        public IActionResult GetDetailNotification(int? nId, string fromMiti, string toMiti)
        {
            DateTime? fromDate = fromMiti == null? null: DateMiti.GetDateMiti.GetDate(fromMiti);
            DateTime? toDate = toMiti == null?null: DateMiti.GetDateMiti.GetDate(toMiti);
            return Ok(repo.GetDetailNotification(_sessionData.CurrentUser.Id, nId, fromDate,toDate));
        }
        public IActionResult SaveApplicationRequest(int id, int status, int? approvedBy, string approvedDate, string remarks)
        {
            DateTime apprvDate = DateTime.Now;
            if (!string.IsNullOrEmpty(approvedDate))
                apprvDate = DateMiti.GetDateMiti.GetDate(approvedDate);

            var data = repo.SaveApplicationRequest(id, status, approvedBy, apprvDate, remarks);
            return Ok(data);
        }

        public IActionResult SaveapplicationrequestMultiple(int[] id, int status, int? approvedBy, string approvedDate, string remarks)
        {
            DateTime apprvDate = DateTime.Now;
            if (!string.IsNullOrEmpty(approvedDate))
                apprvDate = DateMiti.GetDateMiti.GetDate(approvedDate);

            var data = repo.SaveapplicationrequestMultiple(id, status, approvedBy, apprvDate, remarks);
            return Ok(data);
        }
        #endregion

        #region Backup
        public IActionResult Backup()
        {
            var result = (DbResponse)repo.GetBackup();
            if (result.HasError)
            {
                TempData["Error"] = result.Message;
            }
            else
            {
                TempData["Success"] = "Successfully processed your database backup request.";
            }
            return RedirectToAction("Index", "Home", new { area = "Hrm" });
        }
        #endregion

        #region Menu
        public IActionResult Navigation()
        {
            List<Navigation> navData = new List<Navigation>();
            navData = JsonConvert.DeserializeObject<List<Navigation>>(repo.GetNavigation().Response.ToString());
            //bool dashboardValue = configuration.GetValue<bool>("PISVersion:enabled");
            bool dashboardValue =_tenant.PISVersionEnable;
            if (dashboardValue) navData.RemoveAll(nav => new int[] { 17, 22, 26, 46, 71 }.Contains(nav.Id));
            ViewBag.DataTranferAllow = repo.DataTranferAllow();
            return PartialView("hrm.nav.left", navData);
        }

        #endregion

        //public IActionResult ApiCall()
        //{
        //    var param = new { clientId = _tenant.AmcClient_Id };
        //    //var param = new { clientId = configuration.GetValue<string>("apiUrl:Client_Id") };
        //    AMCModel resp = new AMCModel();
        //    if(_tenant.AmcClient_Id == "827c4d7d-2b2e-4ba4-8fcf-ff5777693f82")
        //    {
        //        resp.IsPaused = true;
        //        return Json(resp);
        //    }
        //    var AmcApiUrl = _tenant.AmcApiUrl;
        //    ServicePointManager.ServerCertificateValidationCallback += (sender, certificate, chain, sslPolicyErrors) => true;
        //    var request = APIHelper.MakeRequest("GET", $"{AmcApiUrl}/Client", param);
        //    try
        //    {
        //        var response = request.GetResponse();
        //        using (StreamReader reader = new StreamReader(response.GetResponseStream()))
        //        {
        //            resp = JsonConvert.DeserializeObject<AMCModel>(reader.ReadToEnd());
        //        }
        //    }
        //    catch (Exception ex)
        //    {
        //        string logFile = System.IO.Path.Combine(_tenant.Amclogpath, "Errorlog.txt");
        //        System.IO.File.WriteAllText(logFile, (ex.InnerException != null ? ex.InnerException.InnerException != null ? ex.InnerException.InnerException.Message : ex.InnerException.Message : ex.Message) + "__" + request.RequestUri.ToString());
        //    }
        //    return Json(resp);
        //}

        public IActionResult ApiCall()
        {
            bool useMultiTenancy = configuration.GetValue<bool>("UseMultiTenancy");
            string clientId;
            string apiUrl;
            string logPath;
            if (useMultiTenancy)
            {
                clientId = _tenant.AmcClient_Id;
                apiUrl = _tenant.AmcApiUrl;
                logPath = _tenant.Amclogpath;
            }
            else
            {
                clientId = configuration.GetValue<string>("apiUrl:Client_Id");
                apiUrl = configuration.GetValue<string>("apiUrl:key");
                logPath = configuration["apiUrl:logpath"];
            }

            var param = new { clientId = clientId };
            AMCModel resp = new AMCModel();
            if (clientId == "827c4d7d-2b2e-4ba4-8fcf-ff5777693f82")
            {
                resp.IsPaused = true;
                return Json(resp);
            }
  
            ServicePointManager.ServerCertificateValidationCallback += (sender, certificate, chain, sslPolicyErrors) => true;
            var request = APIHelper.MakeRequest("GET", $"{apiUrl}/Client", param);
            try
            {
                var response = request.GetResponse();
                using (StreamReader reader = new StreamReader(response.GetResponseStream()))
                {
                    resp = JsonConvert.DeserializeObject<AMCModel>(reader.ReadToEnd());
                }
            }
            catch (Exception ex)
            {
                string logFile = System.IO.Path.Combine(logPath, "Errorlog.txt");
                System.IO.File.WriteAllText(logFile, (ex.InnerException != null ? ex.InnerException.InnerException != null ? ex.InnerException.InnerException.Message : ex.InnerException.Message : ex.Message) + "__" + request.RequestUri.ToString());
            }
            return Json(resp);
        }



        public IActionResult GetPISVersion()
        {
            bool dashboardValue = configuration.GetValue<bool>("PISVersion:enabled");
            return Ok(dashboardValue);
        }
    }
}