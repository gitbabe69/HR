using System;
using System.Collections.Generic;
using System.Globalization;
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
    public class FieldApplicationController : BaseController
    {
        private readonly HrmRepo repo;
        private readonly SessionData _sessionData;
        private readonly TenantContext _tenant;
        public FieldApplicationController(HrmRepo _repo,TenantContext tenant , 
            SessionData sessionData,
            HrmUtility permissionUtility
            ) : base(sessionData, permissionUtility, tenant)
        {
            repo = _repo;
            _sessionData = sessionData;
            _tenant = tenant;
        }
        public IActionResult Index()
        {
            return View();
        }

        #region Field Application
        public IActionResult GetEmployeeFieldApplication()
        {
            return Ok(repo.GetEmployeeFieldApplication(_sessionData.CurrentUser.Id));
        }

        public IActionResult GetFieldApplication(int? id, int page = 1)
        {
            object result;
            int? officeId = null;
            if (repo.HasPermission(EHrmPermission.OfficeAdministrator))
            {
                var userOffice = (DbResponse)repo.GetCurrentUserOffice();
                officeId = Convert.ToInt32(userOffice.Response);
                result = repo.GetFieldApplication(id, officeId, page);
            }
            else
            {
                result = repo.GetFieldApplication(id, officeId, page);
            }

            return Ok(result);
        }
        public IActionResult PostFieldApplication(FieldApplication model, string FieldDate, IFormFile Attachment = null)
        {
            var foldername = _tenant.Name;
            var fieldDate = DateHelper.GetDate(FieldDate);
            var approvedDate = DateHelper.GetDate(model.ApprovedDate);
            if (model.RecommendBy > 0 && model.ApprovedBy > 0)
            {
                model.RecommendStatus = 2;
                model.ApprovedStatus = 2;
            }
            else
            {
                DateTime timeFrom = DateTime.Today.Add(model.TimeFrom);
                DateTime timeTo = DateTime.Today.Add(model.TimeTo);
                string displayTimeFrom = timeFrom.ToString("hh:mm tt");
                string displayTimeTo = timeTo.ToString("hh:mm tt");
                //model.NotifyTitle = SessionData.CurrentUser.Name + " ले <i><b> " + FieldDate + " गते " + model.TimeFrom + " देखि " + model.TimeTo + " समयसम्म </i></b> क्षेत्र भ्रमण आवेदनको लागि अनुरोध गर्नुभएको छ।";
                model.NotifyTitle = _sessionData.CurrentUser.Name + " ले <i><b> " + FieldDate + " गते " + displayTimeFrom + " देखि " + displayTimeTo + " समयसम्म </i></b> क्षेत्र भ्रमण आवेदनको लागि अनुरोध गर्नुभएको छ।";
                model.EmployeeId = _sessionData.CurrentUser.Id;
                model.RecommendStatus = 1;
            }

            if (Attachment != null)
            {
                var fmodel = Attachment.SaveFile(foldername);
                if (fmodel != null)
                {
                    model.Attachment = fmodel.FilePath;
                }
            }
            return Json(repo.PostFieldApplication(model, fieldDate, approvedDate));
        }

        public IActionResult DeleteFieldApplication(int Id)
        {
            return Ok(repo.DeleteFieldapplication(Id));
        }
        #endregion
    }
}