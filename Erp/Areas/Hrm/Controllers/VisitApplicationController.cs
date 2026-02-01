using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using ErpSystem;
using Helper;
using Helper.MultiTenancy;
using Hrm;
using Hrm.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace Erp.Areas.Hrm.Controllers
{
    [Area("hrm")]
    [Authorize]
    [Authorize(Policy = "hrm-user")]
    [Authorize(Policy = "hrm-office")]
    public class VisitApplicationController : BaseController
    {
        private readonly HrmRepo repo;
        private readonly SessionData _sessionData;
        private readonly TenantContext _tenant;
        public VisitApplicationController(HrmRepo _repo,TenantContext teanant , SessionData sessionData, HrmUtility permissionUtility):base(sessionData, permissionUtility, teanant)
        {
            repo = _repo;
            _sessionData = sessionData;
            _tenant = teanant;
        }
        public IActionResult Index()
        {
            return View();
        }
        #region Visit Application

        public ActionResult GetEmployeeVisitApplication()
        {
            return Ok(repo.GetEmployeeVisitApplication(_sessionData.CurrentUser.Id));
        }

        public IActionResult GetVisitApplication(int? id, int page = 1)
        {
            object result;
            int? officeId = null;
            if (repo.HasPermission(EHrmPermission.OfficeAdministrator))
            {
                var userOffice = (DbResponse)repo.GetCurrentUserOffice();
                officeId = Convert.ToInt32(userOffice.Response);
                result = repo.GetVisitApplication(id, officeId, page);
            }
            else
            {
                result = repo.GetVisitApplication(id, officeId, page);
            }

            return Ok(result);
        }

        public IActionResult PostVisitApplication(VisitApplication model, string VisitTypeName, string DateFrom, string DateTo, string ApprovedDate, IFormFile Attachment = null)
        {
            var foldername = _tenant.Name;
            var dateFrom = DateHelper.GetDate(DateFrom);
            var dateTo = DateHelper.GetDate(DateTo);
            if (!dateFrom.HasValue || !dateTo.HasValue)
            {
                return Ok(new DbResponse { HasError = true, Message = "Invalid date range!." });
            }
            var approvedDate = DateHelper.GetDate(ApprovedDate);
            if (model.ApprovedBy > 0)
            {
                model.RecommendStatus = 2;
                model.ApprovedStatus = 2;
            }
            else
            {
                //model.NotifyTitle = SessionData.CurrentUser.Name + " request for visit application" + "</br> <i>(from " + DateFrom + " to " + DateTo +")</i>.";
                model.NotifyTitle = _sessionData.CurrentUser.Name + " ले <b><i> "+ DateFrom + " देखि "+ DateTo + " सम्म </i></b>" + VisitTypeName + " भ्रमण/काज आवेदनको लागि अनुरोध गर्नुभएको छ।.";
                model.EmployeeId = _sessionData.CurrentUser.Id;
                model.RecommendStatus = 1;
            }


            if (model.VisitVehicle != null && model.VisitVehicle.Any())
            {
                if (model.VisitVehicle.Contains(-1))               
                    model.VisitVehicleOther = model.VisitVehicleOther;     
                else                    
                    model.VisitVehicleOther = null;                
            }


            if (Attachment != null)
            {
                var fmodel = Attachment.SaveFile(foldername);
                if (fmodel != null)
                {
                    model.Attachment = fmodel.FilePath;
                }
            }
            return Json(repo.PostVisitApplication(model, dateFrom, dateTo, approvedDate));
        }

        [HttpPost]
        public IActionResult DeleteVisitApplication(int Id)
        {
            return Ok(repo.DeleteVisitapplication(Id));
        }
        #endregion

        public IActionResult  getprintvisit(int Id)
        {
            var data = repo.GetPrintVisit(Id);
            return Ok(data);
        }
    }
}