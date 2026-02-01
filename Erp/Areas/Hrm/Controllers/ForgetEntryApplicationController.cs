using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using ErpSystem;
using Helper;
using Hrm;
using Hrm.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Helper.MultiTenancy;

namespace Erp.Areas.Hrm.Controllers
{
    [Area("hrm")]
    [Authorize]
    [Authorize(Policy = "hrm-user")]
    [Authorize(Policy = "hrm-office")]
    public class ForgetentryApplicationController : BaseController
    {
        private readonly HrmRepo repo;
        private readonly SessionData _sessionData;
        private readonly TenantContext _tenant;
        public ForgetentryApplicationController(HrmRepo _repo, TenantContext tenant,
            SessionData sessionData, HrmUtility permissionUtility ) : base(sessionData, permissionUtility, tenant)
        {
            repo = _repo;
            _sessionData = sessionData;
            _tenant = tenant;
        }
        public IActionResult Index()
        {
            return View();
        }

        #region Forget Entry Posting
        public ActionResult GetEmployeeForgetEntryApplication()
        {
            return Ok(repo.GetEmployeeForgetEntryApplication(_sessionData.CurrentUser.Id));
        }
        public IActionResult GetForgetEntryApplication(int? id, int page = 1)
        {
            object result = null;
            int? officeId = null;
            int? departmentId = null;
            if (repo.HasPermission(EHrmPermission.OfficeAdministrator))
            {
                var userOffice = (DbResponse)repo.GetCurrentUserOffice();
                officeId = Convert.ToInt32(userOffice.Response);
                result = repo.GetForgetEntryApplication(id, officeId, departmentId, page);
            }
            else if (repo.HasPermission(EHrmPermission.DepartmentAdministrator))
            {
                var userOffice = (DbResponse)repo.GetCurrentUserOffice();
                officeId = Convert.ToInt32(userOffice.Response);
                var userDepartment = (DbResponse)repo.GetCurrentUserDepartment();
                departmentId = Convert.ToInt32(userDepartment.Response);
                result = repo.GetForgetEntryApplication(id, officeId, departmentId, page);
            }
            else if (repo.HasPermission(EHrmPermission.Administrator))
            {
                result = repo.GetForgetEntryApplication(id, officeId, departmentId, page);
            }

            return Ok(result);
        }

        public IActionResult PostForgetEntryApplication(ForgetEntryApplication model, string ForgotDate, string ApprovedDate, IFormFile Attachment = null)
        {
            var tenantfolder = _tenant.Name;
            var _forgotDate = DateHelper.GetDate(ForgotDate);
            var _approveddate = DateHelper.GetDate(ApprovedDate);
            string Time = new DateTime().Add(model.ForgotTime).ToString("hh:mm tt");
            var checkTypeName = "";
            if(model.CheckType == 1)
            {
                checkTypeName = "Check In";
            }
            if (model.CheckType == 2)
            {
                checkTypeName = "Check Out";
            }
            if (model.CheckType == 3)
            {
                checkTypeName = "Break In";
            }
            if (model.CheckType == 4)
            {
                checkTypeName = "Break Out";
            }

            if (model.RecommendBy > 0 && model.ApprovedBy > 0)
            {
                model.RecommendStatus = 2;
                model.ApprovedStatus = 2;
            }
            else
            {
                model.EmployeeId = _sessionData.CurrentUser.Id;
                model.RecommendStatus = 1;
                model.NotifyTitle = _sessionData.CurrentUser.Name + " ले <i><b> " + ForgotDate + " गते " + Time + " समय " + checkTypeName + " </i></b> हुनु भएको जानकारी गरौदै आवेदनको लागि अनुरोध गर्नुभएको छ।";

            }
            if(Attachment != null)
            {
                var fmodel = Attachment.SaveFile(tenantfolder);
                if (fmodel != null)
                {
                    model.Attachment = fmodel.FilePath;
                }
            }
            var result = repo.PostForgetEntryApplication(model, _forgotDate, _approveddate);
            return Ok(result);   
        }

        public IActionResult DeleteForgetEntryApplication(int Id)
        {
            return Ok(repo.DeleteForgetEntryApplication(Id));
        }

        public IActionResult GetBulkForgetEntryApplication(string date, int officeId, int employeeId)
        {
            var _date = DateHelper.GetDate(date);
            return Ok(repo.GetBulkForgetEntryApplication(_date, officeId, employeeId));
        }
        
        #endregion
    }
}