using ErpSystem;
using Helper;
using Helper.MultiTenancy;
using Hrm;
using Hrm.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Rendering;
using Newtonsoft.Json;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;


namespace Erp.Areas.Hrm.Controllers
{
    [Area("hrm")]
    [Authorize]
    [Authorize(Policy = "hrm-user")]
    [Authorize(Policy = "hrm-office")]
    public class ReportController : BaseController
    {
        private readonly HrmReportRepo repo;
        private readonly HrmRepo re;
        private readonly SystemUser systemUser;
        private readonly SessionData _sessionData;
        private readonly TenantContext _tenant;

        public ReportController(HrmReportRepo _repo, HrmRepo _re, SystemUser _systeUser, TenantContext tenant,
                 SessionData sessionData,
                 HrmUtility permissionUtility
                 ) : base(sessionData, permissionUtility, tenant)
        {
            repo = _repo;
            re = _re; 
            systemUser = _systeUser;
            _sessionData = sessionData;
            _tenant = tenant;   
        }
        public IActionResult Index()
        {
            return View();
        }

        public IActionResult GetDailyAttendanceReport(int ServiceTypeId, int DesignationId, int LevelId,
            string Date, int OfficeId, int DepartmentId, int EmployeeId, int StatusId)
        {
            var _date = DateHelper.GetDate(Date);
            var result = repo.GetDailyAttendanceReport(ServiceTypeId, DesignationId, LevelId, _date, OfficeId, DepartmentId, EmployeeId, StatusId);
            return Ok(result);
        }
        public IActionResult GetEmployeeAttendanceReport(int? Year, int? Month, string? DateFrom, string? DateTo, int OfficeId, int EmployeeId)
        {
            DateTime? datefrom;
            DateTime? dateto;

            if (!string.IsNullOrEmpty(DateFrom) && !string.IsNullOrEmpty(DateTo))
            {
                datefrom = DateHelper.GetDate(DateFrom);
                dateto = DateHelper.GetDate(DateTo);
            }
            //old
            else if (Year.HasValue && Month.HasValue)
            {
                var val = re.GetFiscalYear(Year.Value).Response.ToString();
                var yearVal = JsonConvert.DeserializeObject<List<FiscalYear>>(val);

                var nmFromDate = DateHelper.GetMiti(Convert.ToDateTime(yearVal[0].Start));
                var year = Convert.ToInt32(nmFromDate.Substring(0, 4));

                if (nmFromDate.Substring(5, 2) == "04" && new[] { 1, 2, 3 }.Contains(Month.Value))
                    year += 1;

                datefrom = DateHelper.GetDate(year, Month.Value, 1);
                dateto = DateHelper.GetDate(year, Month.Value, 0);
            }
            else
            {
                return BadRequest("Invalid date parameters supplied.");
            }   

            var result = repo.GetEmployeeAttendanceReport(datefrom, dateto, OfficeId, EmployeeId);
            return Ok(result);
        }



        public IActionResult GetEmployeeAttendanceReportForCalendar(DateTime? datefrom, DateTime? dateto)
        {
            var currentUser = _sessionData.CurrentUser;
            var employeeId = currentUser.Id;
            var officeId = currentUser.OfficeId;
            var result = repo.GetEmployeeAttendanceReport(datefrom, dateto, officeId, employeeId);
            return Ok(result);
        }
       
        public IActionResult GetEmployeeInOutReport(string fromMiti, string toMiti, int Year, int Month, int OfficeId, int EmployeeId,
            int ServiceTypeId, int DesignationId, int LevelId, int DepartmentId, int pageNo = 1)
        {
            var val = re.GetFiscalYear(Year).Response.ToString();
            var yearVal = JsonConvert.DeserializeObject<List<FiscalYear>>(val);

            DateTime? datefrom;
            DateTime? dateto;

            if (!string.IsNullOrEmpty(fromMiti) && !string.IsNullOrEmpty(toMiti))
            {
                datefrom = DateHelper.GetDate(fromMiti);
                dateto = DateHelper.GetDate(toMiti);

                TimeSpan diff = dateto.Value - datefrom.Value;
                if (diff.TotalDays > 32)
                {
                    throw new Exception("Date Range Must Be Between 32 days.");
                }
            }
            else if (Month > 0)
            {
                var nmFromDate = DateHelper.GetMiti(Convert.ToDateTime(yearVal[0].Start));
                var year = Convert.ToInt32(nmFromDate.Substring(0, 4));

                if (nmFromDate.Substring(5, 2) == "04" && new int[] { 1, 2, 3 }.Contains(Month))
                    year += 1;

                datefrom = DateHelper.GetDate(year, Month, 1);
                dateto = DateHelper.GetDate(year, Month, 0);
            }
            else
            {
                datefrom = DateTime.Now;
                dateto = DateTime.Now;
            }

            //var nepaliDatefrom = Year + '-' + Month + '-' + "01";
            //var datefrom = DateHelper.GetDate(nepaliDatefrom);
            //int daysinmonth = DateHelper.GetTotalDaysInMonth(int.Parse(Year), int.Parse(Month));
            //var nepalidateto = Year + '-' + Month + '-' + daysinmonth;
            //var dateto = DateHelper.GetDate(nepalidateto);
            var result = repo.GeEmployeeInOutReport(datefrom, dateto, OfficeId, EmployeeId,
                         ServiceTypeId, DesignationId, LevelId, DepartmentId, pageNo);
            return Ok(result);
        }

        public IActionResult GetEmployeePisReport(int OfficeId, int EmployeeId)
        {
            if (OfficeId == 0 || EmployeeId == 0)
            {
                return Ok(new DbResponse { HasError = true, Message = OfficeId == 0 ? "Please select a Office!." :"Please select a Employee"});
            }
            return Ok(repo.GetEmployeePisReport(OfficeId, EmployeeId));
        }
        
        [HttpPost]
        public IActionResult GetDailyWorkingHourMonthlyReport(int Year, int Month, int OfficeId, int EmployeeId)
        {
            var val = re.GetFiscalYear(Year).Response.ToString();
            var yearVal = JsonConvert.DeserializeObject<List<FiscalYear>>(val);

            var nmFromDate = DateHelper.GetMiti(Convert.ToDateTime(yearVal[0].Start));
            var year = Convert.ToInt32(nmFromDate.Substring(0, 4));

            if (nmFromDate.Substring(5, 2) == "04" && new int[] { 1, 2, 3 }.Contains(Month))
                year += 1;

            var datefrom = DateHelper.GetDate(year, Month, 1);
            var dateto = DateHelper.GetDate(year, Month, 0);

            var result = repo.GetDailyWorkingHourMonthlyReport(datefrom, dateto, OfficeId, EmployeeId);
            return Ok(result);
        }

        [HttpPost]
        public IActionResult GetPeriodicOtherReport(string DateFrom, string DateTo, int OfficeId, int EmployeeId)
        {
            var _fromdate = DateHelper.GetDate(DateFrom);
            var _todate = DateHelper.GetDate(DateTo);
            var result = repo.GetPeriodicOtherReport(_fromdate, _todate, OfficeId, EmployeeId);
            return Ok(result);
        }

        [HttpPost]
        public IActionResult GetLeaveOtherReport(int Year, int OfficeId, int EmployeeId,
            int? DepartmentId, int? ServiceTypeId, int? LevelId, int? DesignationId)
        {
            var val = re.GetFiscalYear(Year).Response.ToString();
            var yearVal = JsonConvert.DeserializeObject<List<FiscalYear>>(val);

            var datefrom =Convert.ToDateTime(yearVal[0].Start);
            var dateto = Convert.ToDateTime(yearVal[0].End);

            var result = repo.GetLeaveOtherReport(datefrom, dateto, OfficeId, EmployeeId, DepartmentId, ServiceTypeId, LevelId, DesignationId);
            return Ok(result);
        }

        [HttpPost]
        public IActionResult GetLeaveAsMonthReport(int Year, int Month, int OfficeId, int EmployeeId,
            int? DepartmentId, int? ServiceTypeId, int? LevelId, int? DesignationId)
        {
            var val = re.GetFiscalYear(Year).Response.ToString();
            var yearVal = JsonConvert.DeserializeObject<List<FiscalYear>>(val);

            var nmFromDate = DateHelper.GetMiti(Convert.ToDateTime(yearVal[0].Start));
            var year = Convert.ToInt32(nmFromDate.Substring(0, 4));

            if (nmFromDate.Substring(5, 2) == "04" && new int[] { 1, 2, 3 }.Contains(Month))
                year += 1;

            var datefrom = DateHelper.GetDate(year, Month, 1);
            var dateto = DateHelper.GetDate(year, Month, 0);

            var result = repo.GetLeavePerMonthReport(datefrom, dateto, OfficeId, EmployeeId, DepartmentId, ServiceTypeId, LevelId, DesignationId);
            return Ok(result);
        }

        [HttpPost]
        public IActionResult GetVisitOtherReport(string DateFrom, string DateTo, int OfficeId, int EmployeeId,
            int? DepartmentId, int? ServiceTypeId, int? LevelId, int? DesignationId)
        {
            var datefrom = DateHelper.GetDate(DateFrom);
            var dateto = DateHelper.GetDate(DateTo);

            var result = repo.GetVisitOtherReport(datefrom, dateto, OfficeId, EmployeeId, DepartmentId, ServiceTypeId, LevelId, DesignationId);
            return Ok(result);
        }
        
        [HttpPost]
        public IActionResult GetTimeCalculationMonthlyReport(int Year, int Month, int OfficeId, int EmployeeId, 
            int? DepartmentId, int? ServiceTypeId, int? LevelId, int? DesignationId, int pageNo = 1)
        {
            var val = re.GetFiscalYear(Year).Response.ToString();
            var yearVal = JsonConvert.DeserializeObject<List<FiscalYear>>(val);

            var nmFromDate = DateHelper.GetMiti(Convert.ToDateTime(yearVal[0].Start));
            var year = Convert.ToInt32(nmFromDate.Substring(0, 4));

            if (nmFromDate.Substring(5, 2) == "04" && new int[] { 1, 2, 3 }.Contains(Month))
                year += 1;

            var datefrom = DateHelper.GetDate(year, Month, 1);
            var dateto = DateHelper.GetDate(year, Month, 0);

            var result = repo.GetTimeCalculationMonthlyReport(datefrom, dateto, OfficeId, EmployeeId, DepartmentId, ServiceTypeId, LevelId, DesignationId, pageNo);
            return Ok(result);
        }
       
        [HttpPost]
        public IActionResult GetAnnualOtherReport(int Year, int OfficeId, int EmployeeId,
            int? DepartmentId, int? ServiceTypeId, int? LevelId, int? DesignationId)
        {
            var val = re.GetFiscalYear(Year).Response.ToString();
            var yearVal = JsonConvert.DeserializeObject<List<FiscalYear>>(val);

            var datefrom = Convert.ToDateTime(yearVal[0].Start);
            var dateto = Convert.ToDateTime(yearVal[0].End);

            var result = repo.GetAnnualOtherReport(datefrom, dateto, OfficeId, EmployeeId, DepartmentId, ServiceTypeId, LevelId, DesignationId);
            return Ok(result);
        }

        [HttpPost]
        public IActionResult GetEmployeeTransferReport(string DateFrom, string DateTo, int OfficeId, int EmployeeId,
            int? DepartmentId, int? ServiceTypeId, int? LevelId, int? DesignationId, int? TransferTypeId)
        {
            var datefrom = DateHelper.GetDate(DateFrom);
            var dateto = DateHelper.GetDate(DateTo);
            var result = repo.GetEmployeeTransferReport(datefrom, dateto, OfficeId, EmployeeId, DepartmentId, ServiceTypeId, LevelId, DesignationId, TransferTypeId);
            return Ok(result);
        }

        [HttpPost]
        public IActionResult GetEmployeePunchDetailReport(int Year, int Month, int OfficeId, int EmployeeId)
        {
            var val = re.GetFiscalYear(Year).Response.ToString();
            var yearVal = JsonConvert.DeserializeObject<List<FiscalYear>>(val);

            var nmFromDate = DateHelper.GetMiti(Convert.ToDateTime(yearVal[0].Start));
            var year = Convert.ToInt32(nmFromDate.Substring(0, 4));

            if (nmFromDate.Substring(5, 2) == "04" && new int[] { 1, 2, 3 }.Contains(Month))
                year += 1;

            var datefrom = DateHelper.GetDate(year, Month, 1);
            var dateto = DateHelper.GetDate(year, Month, 0);

            var result = repo.GetEmployeePunchDetailReport(datefrom, dateto, OfficeId, EmployeeId);
            return Ok(result);
        }

        [HttpPost]
        public IActionResult GetEmployeeAttendanceSummaryReport(int Year, int Month, int OfficeId, int EmployeeId,
           int? DepartmentId, int? ServiceTypeId, int? LevelId, int? DesignationId)
        {
            var val = re.GetFiscalYear(Year).Response.ToString();
            var yearVal = JsonConvert.DeserializeObject<List<FiscalYear>>(val);

            var nmFromDate = DateHelper.GetMiti(Convert.ToDateTime(yearVal[0].Start));
            var year = Convert.ToInt32(nmFromDate.Substring(0, 4));

            if (nmFromDate.Substring(5, 2) == "04" && new int[] { 1, 2, 3 }.Contains(Month))
                year += 1;

            var datefrom = DateHelper.GetDate(year, Month, 1);
            var dateto = DateHelper.GetDate(year, Month, 0);
            var result = repo.GetEmployeeAttendanceSummaryReport(datefrom, dateto, OfficeId, EmployeeId, DepartmentId, ServiceTypeId, LevelId, DesignationId);
            return Ok(result);
        }

        //[HttpPost]  
        //public IActionResult GetMonthlySummaryreport(string DateFrom, string DateTo, int OfficeId, int EmployeeId,
        //   int? DepartmentId, int? ServiceTypeId, int? LevelId, int? DesignationId)
        //{

        //    var datefrom = DateHelper.GetDate(DateFrom);
        //    var dateto = DateHelper.GetDate(DateTo);

        //    TimeSpan diff = dateto.Value - datefrom.Value;
        //    if (diff.TotalDays > 32)
        //    {
        //        throw new Exception("Date Range Must Be Between 32 Days.");
        //    }
        //    var result = repo.GetMonthlySummaryReport(datefrom, dateto, OfficeId, EmployeeId, DepartmentId, ServiceTypeId, LevelId, DesignationId);
        //    return Ok(result);
        //}

        [HttpPost]
        public IActionResult GetMonthlySummaryreport(string fromMiti, string toMiti, int Year, int Month, int OfficeId, int EmployeeId,
           int ServiceTypeId, int DesignationId, int LevelId, int DepartmentId)
        {  
            var val = re.GetFiscalYear(Year).Response.ToString();
            var yearVal = JsonConvert.DeserializeObject<List<FiscalYear>>(val);

            DateTime? datefrom;
            DateTime? dateto;

            if (!string.IsNullOrEmpty(fromMiti) && !string.IsNullOrEmpty(toMiti))
            {
                datefrom = DateHelper.GetDate(fromMiti);
                dateto = DateHelper.GetDate(toMiti);

                TimeSpan diff = dateto.Value - datefrom.Value;
                if (diff.TotalDays > 32)
                {
                    throw new Exception("Date Range Must Be Between 32 days.");
                }
            }
            else if (Month > 0)
            {
                var nmFromDate = DateHelper.GetMiti(Convert.ToDateTime(yearVal[0].Start));
                var year = Convert.ToInt32(nmFromDate.Substring(0, 4));

                if (nmFromDate.Substring(5, 2) == "04" && new int[] { 1, 2, 3 }.Contains(Month))
                    year += 1;

                datefrom = DateHelper.GetDate(year, Month, 1);
                dateto = DateHelper.GetDate(year, Month, 0);
            }
            else
            {
                datefrom = DateTime.Now;
                dateto = DateTime.Now;
            }

            var result = repo.GetMonthlySummaryReport(datefrom, dateto, OfficeId, EmployeeId, DepartmentId, ServiceTypeId, LevelId, DesignationId);
            return Ok(result);
        }

        [HttpPost]
        public IActionResult GetMonthlyDetailReportForEmployee(int officeId, int employeeId, string DateFrom, string DateTo)
        {
            //int Year, int Month,
            //var val = re.GetFiscalYear(Year).Response.ToString();
            //var yearVal = JsonConvert.DeserializeObject<List<FiscalYear>>(val);
            //var nmFromDate = DateHelper.GetMiti(Convert.ToDateTime(yearVal[0].Start));
            //var year = Convert.ToInt32(nmFromDate.Substring(0, 4));
            //if (nmFromDate.Substring(5, 2) == "04" && new int[] { 1, 2, 3 }.Contains(Month))
            //    year += 1;
            //var datefrom = DateHelper.GetDate(year, Month, 1);
            //var dateto = DateHelper.GetDate(year, Month, 0);
            var datefrom = DateHelper.GetDate(DateFrom);
            var dateto = DateHelper.GetDate(DateTo);
            var result = repo.GetMonthlyDetailReportForEmployee(officeId, employeeId, datefrom, dateto);
            return Ok(result);
        }

        public IActionResult GetPostStructure()
        {
            return Ok(repo.GetPostStructure());
        }

        public IActionResult GetFieldOtherReport(int Year, int Month, int OfficeId, int EmployeeId)
        {
            var val = re.GetFiscalYear(Year).Response.ToString();
            var yearVal = JsonConvert.DeserializeObject<List<FiscalYear>>(val);

            var nmFromDate = DateHelper.GetMiti(Convert.ToDateTime(yearVal[0].Start));
            var year = Convert.ToInt32(nmFromDate.Substring(0, 4));

            if (nmFromDate.Substring(5, 2) == "04" && new int[] { 1, 2, 3 }.Contains(Month))
                year += 1;

            var datefrom = DateHelper.GetDate(year, Month, 1);
            var dateto = DateHelper.GetDate(year, Month, 0); 
            var result = repo.GetFieldOtherReport(datefrom, dateto, OfficeId, EmployeeId);
            return Ok(result);
        }

        public IActionResult GetDashboardMain()
        {
            //var user = SessionData.CurrentUser.Id;
            return Ok(repo.GetDashboardMain());
        }
        [HttpPost]
        public IActionResult GetDashboardOfficeSpecific(int OfficeId)
        {
            return Ok(repo.GetDashboardOfficeSpecific(OfficeId));
        }

        public JsonResult GetOfficeId()
        {
            var userOffice = (DbResponse)re.GetCurrentUserOffice();
            var officeId = Convert.ToInt32(userOffice.Response);
            return Json(officeId);
        }

        public IActionResult GetEmployeeDashboard()
        {
            var employeeId = _sessionData.CurrentUser.Id;
            var date = DateHelper.GetMiti(DateTime.Now).Split(new string[] { "/", "-" }, StringSplitOptions.RemoveEmptyEntries);
            int year = Convert.ToInt32(date[0]);
            int month = Convert.ToInt32(date[1]);
            int day = Convert.ToInt32(date[2]);
            var dateFrom = Convert.ToDateTime(DateHelper.GetDate(year, month, 1));
            var dateTo = Convert.ToDateTime(DateHelper.GetDate(year, month, day));
            return Ok(repo.GetEmployeeDashboard(dateFrom, dateTo, employeeId));
        }

        public IActionResult GetEmployeeProfile()
        {
            return Ok(repo.GetEmployeeProfile());
        }

        public IActionResult GetEarlyInLateOutReport(string Date, TimeSpan Time, int OfficeId, int InOut)
        {
            var date = DateHelper.GetDate(Date);
            var result = repo.GetEarlyInLateOutReport(date, Time, OfficeId, InOut);
            return Ok(result);
        }
        
        public IActionResult GetDutyRosterEmployeeAttendanceReport(int Year, int Month, int OfficeId, int EmployeeId)
        {
            var val = re.GetFiscalYear(Year).Response.ToString();
            var yearVal = JsonConvert.DeserializeObject<List<FiscalYear>>(val);

            var nmFromDate = DateHelper.GetMiti(Convert.ToDateTime(yearVal[0].Start));
            var year = Convert.ToInt32(nmFromDate.Substring(0, 4));

            if (nmFromDate.Substring(5, 2) == "04" && new int[] { 1, 2, 3 }.Contains(Month))
                year += 1;

            var datefrom = DateHelper.GetDate(year, Month, 1);
            var dateto = DateHelper.GetDate(year, Month, 0);

            var result = repo.GetDutyRosterEmployeeAttendanceReport(datefrom, dateto, OfficeId, EmployeeId);
            return Ok(result);
        }

        public IActionResult GetLeaveAbsentOtherReport(int Year, int Month, int OfficeId, int EmployeeId,
            int? DepartmentId, int? ServiceTypeId, int? LevelId, int? DesignationId)
        {
            var val = re.GetFiscalYear(Year).Response.ToString();
            var yearVal = JsonConvert.DeserializeObject<List<FiscalYear>>(val);

            var nmFromDate = DateHelper.GetMiti(Convert.ToDateTime(yearVal[0].Start));
            var year = Convert.ToInt32(nmFromDate.Substring(0, 4));

            if (nmFromDate.Substring(5, 2) == "04" && new int[] { 1, 2, 3 }.Contains(Month))
                year += 1;

            var datefrom = DateHelper.GetDate(year, Month, 1);
            var dateto = DateHelper.GetDate(year, Month, 0);

            var result = repo.GetLeaveAbsentOtherReport(datefrom, dateto, OfficeId, EmployeeId, DepartmentId, ServiceTypeId, LevelId, DesignationId);
            return Ok(result);
        }

        public IActionResult SaveAttendanceRemarks(string Date,  int EmployeeNo, string Comment, int InOutMode)
        {
            var _Date = DateHelper.GetDate(Date);
            var result = repo.SaveAttendanceRemarks(_Date, EmployeeNo, Comment, InOutMode);
            return Ok(result);
        }

        public IActionResult GetTrainingReport(int FiscalYearId, int DepartmentId, int TrainingId)
        {
            var result = repo.GetTrainingReport(FiscalYearId, DepartmentId, TrainingId);
            return Ok(result);
        }

        public IActionResult GetEmployeeDutyRosterShiftsReport(int officeId, string fromDate, string toDate, int? DepartmentId, int? ServiceTypeId, int? LevelId, int? DesignationId)
        {
            return Ok(repo.GetEmployeeDutyRosterShiftsReport(officeId, fromDate, toDate, DepartmentId, ServiceTypeId, LevelId, DesignationId));
        }
        
        public IActionResult GetDutyRosterDailyAttendanceReport(int ServiceTypeId, int DesignationId, int LevelId,
            string Date, int OfficeId, int DepartmentId, int EmployeeId, int StatusId)
        {
            var _date = DateHelper.GetDate(Date);
            var result = repo.GetDutyRosterDailyAttendanceReport(ServiceTypeId, DesignationId, LevelId, _date, OfficeId, DepartmentId, EmployeeId, StatusId);
            return Ok(result);
        }
        
        public IActionResult GetDeviceTimeReport(string Date, int OfficeId, int DeviceId, TimeSpan FromTime, TimeSpan ToTime)
        {
            var date = DateHelper.GetDate(Date);
            var result = repo.GetDeviceTimeReport(date, OfficeId, DeviceId, FromTime, ToTime);
            return Ok(result);
        }

        public IActionResult GetTotalEmployeeAsPerServiceTypeGenderReport(string Date, int OfficeId = 0)
        {
            var date = DateHelper.GetDate(Date);
            var result = repo.GetTotalEmployeeAsPerServiceTypeGenderReport(date, OfficeId);
            return Ok(result);
        }

        public IActionResult GetTotalEmployeeAsPerDepartmentGenderReport(string Date, int OfficeId)
        {
            var date = DateHelper.GetDate(Date);
            var result = repo.GetTotalEmployeeAsPerDepartmentGenderReport(date, OfficeId);
            return Ok(result);
        }
        public IActionResult GetTotalEmployeeAsPerOfficeGenderReport(string Date, int OfficeId = 0)
        {
            var date = DateHelper.GetDate(Date);
            var result = repo.GetTotalEmployeeAsPerOfficeGenderReport(date, OfficeId);
            return Ok(result);
        }

        [HttpPost]
        public IActionResult GetVisitMLPOtherReport(string DateFrom, string DateTo, int OfficeId, int EmployeeId,
           int? DepartmentId, int? ServiceTypeId, int? LevelId, int? DesignationId)
        {
            var datefrom = DateHelper.GetDate(DateFrom);
            var dateto = DateHelper.GetDate(DateTo);

            var result = repo.GetVisitMLPOtherReport(datefrom, dateto, OfficeId, EmployeeId, DepartmentId, ServiceTypeId, LevelId, DesignationId);
            return Ok(result);
        }
        [HttpPost]
        public IActionResult GetVisitDetailOtherReport(string DateFrom, string DateTo, int OfficeId, int EmployeeId)
        {
            var datefrom = DateHelper.GetDate(DateFrom);
            var dateto = DateHelper.GetDate(DateTo);

            var result = repo.GetVisitDetailOtherReport(datefrom, dateto, OfficeId, EmployeeId);
            return Ok(result);
        }
        [HttpPost]
        public IActionResult GetFieldVisitDetailOtherReport(string DateFrom, string DateTo, int OfficeId, int EmployeeId)
        {
            var datefrom = DateHelper.GetDate(DateFrom);
            var dateto = DateHelper.GetDate(DateTo);

            var result = repo.GetFieldVisitDetailOtherReport(datefrom, dateto, OfficeId, EmployeeId);
            return Ok(result);
        }
        [HttpPost]
        public IActionResult GetLeaveDetailOtherReport(string DateFrom, string DateTo, int OfficeId, int EmployeeId)
        {
            var datefrom = DateHelper.GetDate(DateFrom);
            var dateto = DateHelper.GetDate(DateTo);

            var result = repo.GetLeaveDetailOtherReport(datefrom, dateto, OfficeId, EmployeeId);
            return Ok(result);
        }

        public IActionResult GetNepalSambat()
        {
            var result = repo.GetNepalSambat();
            return Ok(result);
        }

        public IActionResult GetWord(int num)
        {
            var result = repo.GetWord(num);
            return Ok(result);
        }

        public IActionResult GetEmployeeWithRoles(string rolesList)
        {
            var result = repo.GetEmployeeWithRoles(rolesList);
            return Ok(result);
        }
        public IActionResult GetEmployeeOffice(int employeeId)
        {
            var result = repo.GetEmployeeOffice(employeeId);
            return Ok(result);
        }

    }
}