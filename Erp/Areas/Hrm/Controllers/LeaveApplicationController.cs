using System;
using System.Collections.Generic;
using System.Dynamic;
using System.IO;
using System.Linq;
using System.Threading.Tasks;
using ErpSystem;
using Helper;
using Helper.MultiTenancy;
using Hrm;
using Hrm.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.StaticFiles;
using Newtonsoft.Json;
using Newtonsoft.Json.Converters;

namespace Erp.Areas.Hrm.Controllers
{
    [Area("hrm")]
    [Authorize]
    [Authorize(Policy = "hrm-user")]
    [Authorize(Policy = "hrm-office")]
    public class LeaveApplicationController : BaseController
    {
        private readonly HrmRepo repo;
        private IHostingEnvironment hostingEnvironemnt;
        private readonly SessionData _sessionData;
        private readonly TenantContext _tenant;

        public LeaveApplicationController(HrmRepo _repo, IHostingEnvironment _hostingEnvironment, TenantContext tenant ,
             SessionData sessionData,
             HrmUtility permissionUtility
             ) : base(sessionData, permissionUtility, tenant)
        {
            repo = _repo;
            hostingEnvironemnt = _hostingEnvironment;
            _sessionData = sessionData;
            _tenant = tenant;
        }
        public IActionResult Index()
        {
            return View();
        }
        #region Leave Application
        public ActionResult GetEmployeeLeaveApplication()
        {
            return Ok(repo.GetEmployeeLeaveApplication(_sessionData.CurrentUser.Id));
        }

        public IActionResult GetLeaveApplication(int? id, int page = 1)
        {
            object result;
            int? officeId = null;
            if (repo.HasPermission(EHrmPermission.OfficeAdministrator))
            {
                var userOffice = (DbResponse)repo.GetCurrentUserOffice();
                officeId = Convert.ToInt32(userOffice.Response);
                result = repo.GetLeaveApplication(id, officeId, page);
            }
            else
            {
                result = repo.GetLeaveApplication(id, officeId, page);
            }

            return Ok(result);
        }

        public IActionResult LoadLeaveBalance(int LeaveTypeId, int EmployeeId, int LeaveAppId)
        {
            if(EmployeeId == 0)
            {
                EmployeeId = _sessionData.CurrentUser.Id;
            }
            return Ok(repo.LoadLeaveBalance(LeaveTypeId, EmployeeId, LeaveAppId));
        }
        public IActionResult LoadLeaveBalancePrevYear(int LeaveTypeId, int EmployeeId, int LeaveAppId)
        {
            if (EmployeeId == 0)
            {
                EmployeeId = _sessionData.CurrentUser.Id;
            }
            return Ok(repo.LoadLeaveBalanceLastYear(LeaveTypeId, EmployeeId, LeaveAppId));
        }

        public IActionResult LeaveAppliedByEmployee(string nDateFrom, string nDateTo, int LeaveTypeId, bool? IsHalfDay, int EmployeeId)
        {
            var DateFrom = DateHelper.GetDate(nDateFrom);
            var DateTo = DateHelper.GetDate(nDateTo);
            if (EmployeeId == 0)
            {
                EmployeeId = _sessionData.CurrentUser.Id;
            }
            return Ok(repo.LeaveAppliedByEmployee(DateFrom, DateTo, LeaveTypeId, IsHalfDay, EmployeeId));
        }
        public IActionResult CurrentEmployee()
        {
            return Ok(_sessionData.CurrentUser.Id);
        }
        public IActionResult PostLeaveApplication(LeaveApplication model, string LeaveTypeName, string DateFrom, string DateTo, string ApprovedDate, int Holidays, int Weekoffdays, int SelectedDays, int? RemainingDays, IFormFile Attachment = null)
        {
            var foldername = _tenant.Name;
            var dateFrom = DateHelper.GetDate(DateFrom);
            var dateTo = DateHelper.GetDate(DateTo);
            
            if (!dateFrom.HasValue || !dateTo.HasValue)
            {
                return Ok(new DbResponse { HasError = true, Message = "Invalid date range!." });
            }

            if (dateFrom.HasValue && dateTo.HasValue && model.IsHalfDay == false)
            {
                var tempEmployee = model.EmployeeId > 0 ? model.EmployeeId : _sessionData.CurrentUser.Id;
                var leaveRemain = (DbResponse)repo.LoadLeaveBalance(model.LeaveTypeId, tempEmployee, model.Id);
                var leaveApp = (DbResponse)repo.LeaveAppliedByEmployee(dateFrom, dateTo, model.LeaveTypeId, model.IsHalfDay, tempEmployee);

                var converter = new ExpandoObjectConverter();
                dynamic objLeaveRemain = JsonConvert.DeserializeObject<List<ExpandoObject>>(leaveRemain.Response.ToString(), converter).FirstOrDefault();
                dynamic objLeaveApp = JsonConvert.DeserializeObject<List<ExpandoObject>>(leaveApp.Response.ToString(), converter).FirstOrDefault();
                var AssignedLeave = objLeaveRemain.OpeningLeave + objLeaveRemain.CurrentLeave;
                var RemainingLeave = AssignedLeave - objLeaveRemain.LeaveTaken;
                var Leaveday = objLeaveApp.Leaveday;
                if (Leaveday > RemainingLeave)
                {
                    return Ok(new DbResponse { HasError = true, Message = "Employee do not have enough Leave of " + SelectedDays + " days" });
                }

                //DateTime dtFrom = Convert.ToDateTime(dateFrom);
                //DateTime dtTo = Convert.ToDateTime(dateTo);
                //TimeSpan diffDate = (dtTo - dtFrom);
                //TimeSpan leaveApplied = diffDate.Add(new TimeSpan(1, 00, 00, 00));
                //if (leaveApplied.Days > RemainingDays || SelectedDays > RemainingDays)
                //{
                //    return Ok(new DbResponse { HasError = true, Message = "Employee do not have enough Leave of " + SelectedDays + " days" });
                //}
            }

            var approvedDate = DateHelper.GetDate(ApprovedDate);
            if (model.IsLeaveAppacceptByExec)
            {
                model.RecommendStatus = 2;
                model.ApprovedStatus = 1;
            }
            else if (model.RecommendBy > 0 && model.ApprovedBy > 0)
            {
                model.RecommendStatus = 2;
                model.ApprovedStatus = 2;
            }
            else
            {
                //model.NotifyTitle = SessionData.CurrentUser.Name + " requested for Leave application" + "</br> <i>(from " + DateFrom + " to " + DateTo + ")</i>.";
                model.NotifyTitle = _sessionData.CurrentUser.Name + " ले <i><b> " + DateFrom + " देखि " + DateTo + " सम्म </i></b>" + LeaveTypeName + " विदा आवेदनको लागि अनुरोध गर्नुभएको छ।";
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

            return Json(repo.PostLeaveApplication(model, dateFrom, dateTo, approvedDate, Holidays, Weekoffdays));
        }
 
        public IActionResult PostLeaveApplicationPrevYear(LeaveApplication model, string LeaveTypeName, string DateFrom, string DateTo, string ApprovedDate, int Holidays, int Weekoffdays, int SelectedDays, int? RemainingDays, int? RemainingLeaveCurrent, IFormFile Attachment = null)
        {
            var foldername = _tenant.Name;
            var dateFrom = DateHelper.GetDate(DateFrom);
            var dateTo = DateHelper.GetDate(DateTo);

            if (!dateFrom.HasValue || !dateTo.HasValue)
            {
                return Ok(new DbResponse { HasError = true, Message = "Invalid date range!." });
            }

            if (dateFrom.HasValue && dateTo.HasValue && model.IsHalfDay == false)
            {
                var tempEmployee = model.EmployeeId > 0 ? model.EmployeeId : _sessionData.CurrentUser.Id;
                var leaveRemain = (DbResponse)repo.LoadLeaveBalanceLastYear(model.LeaveTypeId, tempEmployee, model.Id);
                var leaveApp = (DbResponse)repo.LeaveAppliedByEmployee(dateFrom, dateTo, model.LeaveTypeId, model.IsHalfDay, tempEmployee);

                var converter = new ExpandoObjectConverter();
                dynamic objLeaveRemain = JsonConvert.DeserializeObject<List<ExpandoObject>>(leaveRemain.Response.ToString(), converter).FirstOrDefault();
                dynamic objLeaveApp = JsonConvert.DeserializeObject<List<ExpandoObject>>(leaveApp.Response.ToString(), converter).FirstOrDefault();
                var AssignedLeave = objLeaveRemain.OpeningLeave + objLeaveRemain.CurrentLeave;
                var RemainingLeave = AssignedLeave - objLeaveRemain.LeaveTaken;
                var Leaveday = objLeaveApp.Leaveday;
                if (Leaveday > RemainingLeave)
                {
                    return Ok(new DbResponse { HasError = true, Message = "Employee do not have enough Leave of " + SelectedDays + " days" });
                }

                //DateTime dtFrom = Convert.ToDateTime(dateFrom);
                //DateTime dtTo = Convert.ToDateTime(dateTo);
                //TimeSpan diffDate = (dtTo - dtFrom);
                //TimeSpan leaveApplied = diffDate.Add(new TimeSpan(1, 00, 00, 00));
                //if (leaveApplied.Days > RemainingDays || SelectedDays > RemainingDays)
                //{
                //    return Ok(new DbResponse { HasError = true, Message = "Employee do not have enough Leave of " + SelectedDays + " days" });
                //}
            }

            var approvedDate = DateHelper.GetDate(ApprovedDate);
            if (model.RecommendBy > 0 && model.ApprovedBy > 0)
            {
                model.RecommendStatus = 2;
                model.ApprovedStatus = 2;
            }
            else
            {
                //model.NotifyTitle = SessionData.CurrentUser.Name + " requested for Leave application" + "</br> <i>(from " + DateFrom + " to " + DateTo + ")</i>.";
                model.NotifyTitle = _sessionData.CurrentUser.Name + " ले <i><b> " + DateFrom + " देखि " + DateTo + " सम्म </i></b>" + LeaveTypeName + " विदा आवेदनको लागि अनुरोध गर्नुभएको छ।";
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

            return Json(repo.PostLeaveApplicationPrevYear(model, dateFrom, dateTo, approvedDate, Holidays, Weekoffdays, RemainingLeaveCurrent ?? 0));
        }
        public IActionResult UpdateStatus(int Id , int Status , string Remarks)
        {
            var UserId = _sessionData.CurrentUser.Id;
            var data = repo.saveLeaveApplicationRequest(Id, Status, Remarks, UserId);
            return Ok(data);
        }
        public IActionResult DeleteLeaveApplication(int Id)
        {
            return Ok(repo.DeleteLeaveApplication(Id));
        }

        public IActionResult GetPrintLeave(int LaId, string DateFrom, string DateTo, int EmployeeId, int LeaveTypeId, int OfficeId)
        {
            var FromDate = DateHelper.GetDate(DateFrom);
            var ToDate = DateHelper.GetDate(DateTo);
            var data = repo.GetPrintLeave(LaId, FromDate, ToDate, EmployeeId, LeaveTypeId, OfficeId);
            return Ok(data);
        }
        #endregion

    }
}