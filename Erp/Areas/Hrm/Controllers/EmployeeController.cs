using DocumentFormat.OpenXml.Vml;
using ErpSystem;
using Helper;
using Helper.MultiTenancy;
using Hrm;
using Hrm.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Caching.Memory;
using Newtonsoft.Json;
using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Threading.Tasks;

namespace Erp.Areas.Hrm.Controllers
{
    [Area("hrm")]
    [Authorize]
    [Authorize(Policy = "hrm-user")]
    [Authorize(Policy = "hrm-office")]
    [System.Runtime.InteropServices.Guid("88E1E7FF-E18A-4243-9C44-CB00403C0219")]
    public class EmployeeController : BaseController
    {
        private readonly IHostingEnvironment _hostingEnvironment;
        private readonly IMemoryCache _cache;

        private readonly HrmRepo repo;
        private readonly SessionData _sessionData;
        private readonly TenantContext _tenant;


        public EmployeeController(HrmRepo _repo, IHostingEnvironment environment, TenantContext tenant ,SessionData sessionData, HrmUtility permissionUtility, IMemoryCache cache) : base(sessionData, permissionUtility, tenant)
        {
            repo = _repo;
            _hostingEnvironment = environment;
            _sessionData = sessionData;
            _tenant = tenant;
            _cache = cache;
        }
        public IActionResult Index()
        {
            return View();
        }

        public JsonResult GetRole()
        {
            return Json(repo.GetRole(), Utility.JsonSetting);
        }
        
        public IActionResult GetRecommenderApproverList(bool allApprover = false)
        {
            return Ok(repo.GetRecommenderApproverList(allApprover));
        }

        public IActionResult CountEmployeeLeaveVisitAtt(string nFromDate, string nToDate, string nDate, int? employeeId, int? laId, int? vaId, int? fgId, 
                bool laHalfDay = false, bool laReq  = false, bool vaReq = false)
        {
            if (employeeId == null)
            {
                employeeId = _sessionData.CurrentUser.Id;
            }
            var eFromDate = DateHelper.GetDate(nFromDate);
            var eToDate = DateHelper.GetDate(nToDate);
            var eDate = DateHelper.GetDate(nDate);

            return Ok(repo.CountEmployeeLeaveVisitAtt(eFromDate, eToDate, eDate, employeeId, laId, vaId, fgId, laHalfDay, laReq, vaReq));

        }

        //For reports
        public IActionResult LoadAllEmployeeDropdown(int nYearValue, int nMonthValue, string nDateValue, string nFromDate, string nToDate, int officeId, int departmentId, int serviceTypeId, int levelId, int designationId)
        {
            DateTime? eFromDate = new DateTime();
            DateTime? eToDate = new DateTime();
            int employeeid = 0;
            if (!repo.HasPermission(EHrmPermission.Administrator) && !repo.HasPermission(EHrmPermission.OfficeAdministrator))
            {
                employeeid = _sessionData.CurrentUser.Id;
            }

            if (repo.HasPermission(EHrmPermission.DepartmentAdministrator))
            {
                employeeid = 0;
                var val = (DbResponse)repo.GetDepartment();
                var departments = JsonConvert.DeserializeObject<List<Department>>(val.Response.ToString());
                departmentId = departments.First().Id;
            }

            if (nYearValue > 0)
            {
                var val = repo.GetFiscalYear(nYearValue).Response.ToString();
                var yearVal = JsonConvert.DeserializeObject<List<FiscalYear>>(val);
                if (nMonthValue == 0)
                {
                    eFromDate = Convert.ToDateTime(yearVal[0].Start);
                    eToDate = Convert.ToDateTime(yearVal[0].End);
                }
                else if (nMonthValue > 0)
                {
                    var nmFromDate = DateHelper.GetMiti(Convert.ToDateTime(yearVal[0].Start));
                    var year = Convert.ToInt32(nmFromDate.Substring(0, 4));

                    if (nmFromDate.Substring(5, 2) == "04" && new int[] { 1, 2, 3 }.Contains(nMonthValue))
                        year += 1;

                    eFromDate = DateHelper.GetDate(year, nMonthValue, 1);
                    eToDate = DateHelper.GetDate(year, nMonthValue, 0);
                }
            }
            else if (nDateValue != null)
            {
                eFromDate = DateHelper.GetDate(nDateValue);
                eToDate = eFromDate;
            }
            else if (nFromDate != null && nToDate != null)
            {
                eFromDate = DateHelper.GetDate(nFromDate);
                eToDate = DateHelper.GetDate(nToDate);
            }

            return Ok(repo.LoadAllEmployeeDropdown(eFromDate, eToDate, officeId, departmentId, serviceTypeId, levelId, designationId, employeeid));
        }
        public IActionResult LoadEmployeeDropdown(int nYearValue, int nMonthValue, string nDateValue, string nFromDate, string nToDate,  int officeId, int departmentId, int serviceTypeId, int levelId, int designationId, bool showAllEmployee = false)
        {
            DateTime? eFromDate = new DateTime();
            DateTime? eToDate = new DateTime();
            int employeeid = 0;
            var cu = _sessionData.CurrentUser;
            int.TryParse(Utility.SecurityAuditId, out int auid);
            if (!repo.HasPermission(EHrmPermission.Administrator) && !repo.HasPermission(EHrmPermission.OfficeAdministrator) && auid != cu.Id)
            {
                employeeid = cu.Id;
            }
            if (repo.HasPermission(EHrmPermission.DepartmentAdministrator))
            {
                employeeid = 0;
                var val = (DbResponse)repo.GetDepartment();
                var departments = JsonConvert.DeserializeObject<List<Department>>(val.Response.ToString());
                departmentId = departments.First().Id;
            }
            if (nYearValue > 0)
            {
                var val = repo.GetFiscalYear(nYearValue).Response.ToString();
                var yearVal = JsonConvert.DeserializeObject<List<FiscalYear>>(val) ;
                if(nMonthValue == 0)
                {
                    eFromDate = Convert.ToDateTime(yearVal[0].Start);
                    eToDate = Convert.ToDateTime(yearVal[0].End);
                }
                else if (nMonthValue > 0)
                {
                    var nmFromDate = DateHelper.GetMiti(Convert.ToDateTime(yearVal[0].Start));
                    var year = Convert.ToInt32(nmFromDate.Substring(0, 4));

                    if (nmFromDate.Substring(5, 2) == "04" && new int[] { 1, 2, 3 }.Contains(nMonthValue))
                        year += 1;

                    eFromDate = DateHelper.GetDate(year, nMonthValue, 1);
                    eToDate = DateHelper.GetDate(year, nMonthValue, 0);
                }
            }
            else if (nDateValue != null)
            {
                eFromDate = DateHelper.GetDate(nDateValue);
                eToDate = eFromDate;
            }
            else if(nFromDate != null && nToDate != null)
            {
                eFromDate = DateHelper.GetDate(nFromDate);
                eToDate = DateHelper.GetDate(nToDate);
            }
            
            return Ok(repo.LoadEmployeeDropdown(eFromDate, eToDate, officeId, departmentId, serviceTypeId, levelId, designationId, employeeid, showAllEmployee));
        }

        public IActionResult LoadDutyRosterEmployeeDropdown(int nYearValue, int nMonthValue, string nDateValue, string nFromDate, string nToDate, int officeId, int departmentId, int serviceTypeId, int levelId, int designationId)
        {
            DateTime? eFromDate = new DateTime();
            DateTime? eToDate = new DateTime();
            int employeeid = 0;
            if (!repo.HasPermission(EHrmPermission.Administrator) && !repo.HasPermission(EHrmPermission.OfficeAdministrator))
            {
                employeeid = _sessionData.CurrentUser.Id;
            }
            if (nYearValue > 0)
            {
                var val = repo.GetFiscalYear(nYearValue).Response.ToString();
                var yearVal = JsonConvert.DeserializeObject<List<FiscalYear>>(val);
                if (nMonthValue == 0)
                {
                    eFromDate = Convert.ToDateTime(yearVal[0].Start);
                    eToDate = Convert.ToDateTime(yearVal[0].End);
                }
                else if (nMonthValue > 0)
                {
                    var nmFromDate = DateHelper.GetMiti(Convert.ToDateTime(yearVal[0].Start));
                    var year = Convert.ToInt32(nmFromDate.Substring(0, 4));

                    if (nmFromDate.Substring(5, 2) == "04" && new int[] { 1, 2, 3 }.Contains(nMonthValue))
                        year += 1;

                    eFromDate = DateHelper.GetDate(year, nMonthValue, 1);
                    eToDate = DateHelper.GetDate(year, nMonthValue, 0);
                }
            }
            else if (nDateValue != null)
            {
                eFromDate = DateHelper.GetDate(nDateValue);
                eToDate = eFromDate;
            }
            else if (nFromDate != null && nToDate != null)
            {
                eFromDate = DateHelper.GetDate(nFromDate);
                eToDate = DateHelper.GetDate(nToDate);
            }

            return Ok(repo.LoadDutyRosterEmployeeDropdown(eFromDate, eToDate, officeId, departmentId, serviceTypeId, levelId, designationId, employeeid));
        }

        //validation
        [HttpPost]
        public IActionResult DuplicateEmployeeEmail(string email, int? id )
        {
            return Ok(repo.DuplicateEmployeeEmail(email, id));
        }
        [HttpPost]
        public IActionResult DuplicateEmployeeNo(Int64 empNo, int? id)
        {
            return Ok(repo.DuplicateEmployeeNo(empNo, id));
        }
        [HttpPost]
        public IActionResult DuplicateEmployeeMobile(Int64 mobileNo, int? id)
        {
            return Ok(repo.DuplicateEmployeeMobile(mobileNo, id));
        }

        #region Employee

        //[HttpGet]
        //public IActionResult GetEmployeeGrid()
        //{
        //    string cacheKey = $"EMPLOYEE_GRID_{_tenant.Id}";
        //    ClearEmployeeCache();


        //    if (!_cache.TryGetValue(cacheKey, out object employees))
        //    {
        //        var dbResult = repo.GetEmployeeGrid() as DbResponse;
        //        employees = JsonConvert.DeserializeObject<List<dynamic>>(dbResult.Response.ToString());

        //        var cacheOptions = new MemoryCacheEntryOptions
        //        {
        //            AbsoluteExpirationRelativeToNow = TimeSpan.FromMinutes(30),
        //            SlidingExpiration = TimeSpan.FromMinutes(10),
        //            Priority = CacheItemPriority.High
        //        };
        //        _cache.Set(cacheKey, employees, cacheOptions);
        //    }

        //    var response = new DbResponse
        //    {
        //        HasError = false,
        //        Message = string.Empty,
        //        Response = employees
        //    };
        //    return Ok(response);
        //}

        public IActionResult GetEmployeeGrid(int page = 1)
        {
            var result = repo.GetEmployeeGrid(page);
            return Ok(result);
        }

        //public IActionResult GetEmployeeGrid(int page = 1, int pageSize = 50, string search = "", string sort = "")
        //{
        //    var result = repo.GetEmployeeGrid(page, pageSize, search, sort);
        //    return Ok(result);
        //}



        //public IActionResult GetEmployee(int? id, int page = 1)
        //{
        //    object result;
        //    int? officeId = null;
        //    if (repo.HasPermission(EHrmPermission.OfficeAdministrator))
        //    {
        //        var userOffice = (DbResponse)repo.GetCurrentUserOffice();
        //        officeId = Convert.ToInt32(userOffice.Response);
        //        result = repo.GetEmployee(id, officeId, page);
        //    }
        //    else
        //    {
        //        result = repo.GetEmployee(id, officeId, page);
        //    }

        //    return Ok(result);
        //}
        [HttpPost]
        public IActionResult GetEmployee(int id)
        {
            return Ok(repo.GetEmployee(id));
        }

        public IActionResult GetEmployeeDropDown(int? id)
        {
            var result = repo.GetEmployeeDropdown(id);
            return Ok(result);
        }
        public IActionResult GetEmployeeDropDownAccOffice(int officeId)
        {
            object result;
            if (repo.HasPermission(EHrmPermission.OfficeAdministrator))
            {
                var userOffice = (DbResponse)repo.GetCurrentUserOffice();
                officeId = Convert.ToInt32(userOffice.Response);
                result = repo.GetEmployeeDropdownAccOffice(officeId);
            }
            else
            {
                result = repo.GetEmployeeDropdownAccOffice(officeId);
            }

            return Ok(result);
        }

        public IActionResult GetEmployeeDropDownAccMultipleOffice(int[] OfficeId)
        {
            return Ok(repo.GetEmployeeDropDownAccMultipleOffice(OfficeId));
        }

        [HttpPost]
        [CheckHrmPermission(Permission = EHrmPermission.EmployeeManagement)]
        public JsonResult PostEmployee(Employee model, IFormFile image = null)
        {
            var foldername = _tenant.Name;
            if (!(model.Id > 0 && image == null))
            {
                var fmodel = image.SaveFile(foldername);
                if (fmodel != null)
                {
                    model.Photo = fmodel.FilePath;
                 }
            }
            
            var dateOfBirth = DateHelper.GetDate(model.DateOfBirth);
            var decisionDate = DateHelper.GetDate(model.DecisionDate);
            var serviceDate = model.ServiceDate != null ? DateHelper.GetDate(model.ServiceDate) : decisionDate;
            if (model.Id == 0)
            {
                if (!serviceDate.HasValue)
                {
                    return Json(new DbResponse { HasError = true, Message = "Invalid service date!." });
                }
            }
            model.EventId = 1;
            var result = repo.PostEmployee(model, serviceDate, decisionDate, dateOfBirth);
            if (Utility.IsIdentityServerEnabled && model.Id > 0)
            {
                IdentityServer.IdentityServerHelper.SaveEmployee(model);
            }

            return Json(result);
        }

        //[HttpPost]
        //[CheckHrmPermission(Permission = EHrmPermission.EmployeeManagement)]
        //public JsonResult EmployeeState(int employeeId, string nLogDate, string remarks, int status, string nServiceDate)
        //{
        //    DateTime? logDate = DateHelper.GetDate(nLogDate);
        //    DateTime? serviceDate = DateHelper.GetDate(nServiceDate);
        //    int changeStatus = 2;

        //    //miti is empty or not
        //    if (logDate == DateTime.MinValue)
        //    {
        //        return Json(new DbResponse { HasError = true, Message = "Please provide valid service date!." });
        //    }

        //    //manually entry future date as max date can be current date and lower then min date
        //    string[] currentDate = DateTime.Now.ToString("yyyy-MM-dd").Split('-');
        //    int currentDateValue = Convert.ToInt32(currentDate[0] + currentDate[1] + currentDate[2]);
        //    string[] enteredDate = logDate.Value.ToString("yyyy-MM-dd").Split('-');
        //    var enteredDateValue = Convert.ToInt32(enteredDate[0] + enteredDate[1] + enteredDate[2]);
        //    string[] minDate = serviceDate.Value.ToString("yyyy-MM-dd").Split('-');
        //    var minDateValue = Convert.ToInt32(minDate[0] + minDate[1] + minDate[2]);
        //    //Max date calculation
        //    if (enteredDateValue > currentDateValue)
        //    {
        //        return Json(new DbResponse { HasError = true, Message = "Entered miti should not be greater then current miti !" });
        //    }
        //    //Min date calculation
        //    if (enteredDateValue < minDateValue)
        //    {
        //        return Json(new DbResponse { HasError = true, Message = "Entered miti should not be smaller then joining miti !" });
        //    }
        //    //remarks empty or not
        //    if (string.IsNullOrEmpty(remarks))
        //    {
        //        return Json(new DbResponse { HasError = true, Message = "Please provide remarks!." });
        //    }

        //    if (status == 2)
        //    {
        //        changeStatus = 1;
        //    }

        //    var result = repo.EmployeeState(employeeId, logDate, remarks, changeStatus);
        //    return Json(result);

        //}

        #endregion

        #region Employee Office
        public JsonResult GetEmployeeOffice(int employeeId)
        {
            return Json(repo.GetEmployeeOffice(employeeId), Utility.JsonSetting);
        }
        [HttpPost]
        [CheckHrmPermission(Permission = EHrmPermission.EmployeeManagement)]
        public JsonResult PostEmployeeOffice(EmployeeOffice model)
        {
            var decisionDate = DateHelper.GetDate(model.DecisionDate);
            var serviceDate = DateHelper.GetDate(model.ServiceDate);
            if (!serviceDate.HasValue)
            {
                return Json(new DbResponse { HasError = true, Message = "Invalid service date!." });
            }

            var result = repo.PostEmployeeOffice(model, serviceDate, decisionDate);
            if (Utility.IsIdentityServerEnabled)
            {
                IdentityServer.IdentityServerHelper.UpdateEmployeeOffice(model);
            }

            return Json(result);
        }
        #endregion

        #region employee Education
        public ActionResult GetEmployeeEducation(int employeeId)
        {
            return Ok(repo.GetEmployeeEducation(employeeId));
        }

        [HttpPost]
        [CheckHrmPermission(Permission = EHrmPermission.EmployeeManagement)]
        public ActionResult PostEmployeeEducation(EmployeeEducation model)
        {
            var result = repo.PostEmployeeEducation(model);
            return Ok(result);
        }

        [HttpPost]
        [CheckHrmPermission(Permission = EHrmPermission.EmployeeManagement)]
        public ActionResult DeleteEmployeeEducation(int id)
        {
            return Ok(repo.DeleteEmployeeEducation(id));
        }
        #endregion

        #region employee Training
        public ActionResult GetEmployeeTraining(int employeeId)
        {
            return Ok(repo.GetEmployeeTraining(employeeId));
        }

        [HttpPost]
        [CheckHrmPermission(Permission = EHrmPermission.EmployeeManagement)]
        public ActionResult PostEmployeeTraining(EmployeeTraining model)
        {
            var dateFrom = DateHelper.GetDate(model.DateFrom);
            var dateTo = DateHelper.GetDate(model.DateTo);
            if (!dateFrom.HasValue || !dateTo.HasValue)
            {
                return Ok(new DbResponse { HasError = true, Message = "Invalid date range!." });
            }
            var result = repo.PostEmployeeTraining(model, dateFrom, dateTo);
            return Ok(result);
        }

        [HttpPost]
        [CheckHrmPermission(Permission = EHrmPermission.EmployeeManagement)]
        public ActionResult DeleteEmployeeTraining(int id)
        {
            return Ok(repo.DeleteEmployeeTraining(id));
        }
        #endregion

        #region Employee Family
        public JsonResult GetEmployeeFamily(int employeeId)
        {
            return Json(repo.GetEmployeeFamily(employeeId), Utility.JsonSetting);
        }

        [HttpPost]
        [CheckHrmPermission(Permission = EHrmPermission.EmployeeManagement)]
        public JsonResult PostEmployeeFamily(EmployeeFamily model)
        {
            var Dob = DateHelper.GetDate(model.Dob);
            var result = repo.PostEmployeeFamily(model, Dob);
            return Json(result);
        }

        [HttpPost]
        [CheckHrmPermission(Permission = EHrmPermission.EmployeeManagement)]
        public JsonResult DeleteEmployeeFamily(int id)
        {
            return Json(repo.DeleteEmployeeFamily(id));
        }
        #endregion

        #region Employee Document
        public JsonResult GetEmployeeDocument(int employeeId, int? id)
        {
            return Json(repo.GetEmployeeDocument(employeeId, id), Utility.JsonSetting);
        }

        [HttpPost]
        [CheckHrmPermission(Permission = EHrmPermission.EmployeeManagement)]
        public JsonResult PostEmployeeDocument(EmployeeDocument model, IFormFile file = null)
        {
            var foldername = _tenant.Name;
            if (!(model.Id > 0 && file == null))
            {
                var fmodel = file.SaveFile(foldername);
                if (fmodel != null)
                {
                    model.FileName = fmodel.FilePath;
                }
            }
            model.Extension = model.FileName.Split('.').LastOrDefault();
            var result = repo.PostEmployeeDocument(model);
            if (result.HasError)
            {
                return Json(result);
            }
            return Json(repo.GetEmployeeDocument(model.EmployeeId, (int)result.Response));
        }

        [HttpPost]
        [CheckHrmPermission(Permission = EHrmPermission.EmployeeManagement)]
        public JsonResult DeleteEmployeeDocument(int id)
        {
            repo.GetDocumentName(id).DeleteFile();
            return Json(repo.DeleteEmployeeDocument(id));
        }
        #endregion

        #region Employee Leave
        public JsonResult GetEmployeeLeave(int employeeId)
        {
            return Json(repo.GetEmployeeLeave(employeeId), Utility.JsonSetting);
        }

        [HttpPost]
        [CheckHrmPermission(Permission = EHrmPermission.EmployeeManagement)]
        public JsonResult PostEmployeeLeave(List<EmployeeLeave> model, int employeeId)
        {
            var result = repo.PostEmployeeLeave(model, employeeId);
            return Json(result);
        }

        #endregion

        #region Employee Event
        public IActionResult GetEvent(int employeeId)
        {
            var result = repo.GetEvent(employeeId);
            return Ok(result);
        }

        public JsonResult GetTransfer(int employeeId)
        {
            return Json(repo.GetTransfer(employeeId), Utility.JsonSetting);
        }

        public JsonResult GetEmployeeEvent(int employeeId)
        {
            return Json(repo.GetEmployeeEvent(employeeId), Utility.JsonSetting);
        }

        [HttpPost]
        [CheckHrmPermission(Permission = EHrmPermission.EmployeeManagement)]
        public JsonResult PostEmployeeEvent(EmployeeOffice model)
        {
            DateTime? decisionDate = DateHelper.GetDate(model.DecisionDate);
            DateTime? serviceDate = model.ServiceDate != null ? DateHelper.GetDate(model.ServiceDate) : decisionDate;

            var result = repo.PostEmployeeEvent(model, decisionDate, serviceDate);
            if (Utility.IsIdentityServerEnabled)
            {
                IdentityServer.IdentityServerHelper.UpdateEmployeeOffice(model);
            }

            return Json(result);

        }

        [HttpPost]
        [CheckHrmPermission(Permission = EHrmPermission.EmployeeManagement)]
        public JsonResult PostEmployeeReActivate(int employeeId)
        {
            var result = repo.PostEmployeeReactivate(employeeId);
            return Json(result);

        }

        public IActionResult DeleteEmployeeEvent(int Id)
        {
            return Ok(repo.DeleteEmployeeEvent(Id));
        }
        #endregion

        #region Employee Ramana
        public IActionResult GetEmployeeRamana(int employeeId)
        {
            var result = repo.GetEmployeeRamana(employeeId);
            return Ok(result);
        }

       [HttpPost]
        public JsonResult PostEmployeeRamana(EmployeeRamana model)
        {
            DateTime? ramanaDate = DateHelper.GetDate(model.RamanaDate);
            DateTime? salaryAllowanceDate = DateHelper.GetDate(model.SalaryAllowanceDate);
            DateTime? providentFundDeductionDate = DateHelper.GetDate(model.ProvidentFundDeductionDate);
            DateTime? termInsuranceDeductionDate = DateHelper.GetDate(model.TermInsuranceDeductionDate);
            DateTime? patraDate = DateHelper.GetDate(model.PatraDate);

            var result = repo.PostEmployeeRamana(model, ramanaDate, salaryAllowanceDate, providentFundDeductionDate, termInsuranceDeductionDate, patraDate);
           

            return Json(result);
        }

        public IActionResult GetPrintEmployeeRamana(int id, string serviceDate)
        {
            var _serviceDate = DateHelper.GetDate(serviceDate);
            var data = repo.GetPrintEmployeeRamana(id, _serviceDate);
            return Ok(data);
        }
        #endregion

        #region EmployeeOfficeAddition
        public IActionResult GetEmployeeOfficeAddition(int employeeId)
        {
            return Ok(repo.GetEmployeeOfficeAddition(employeeId));
        }

        [HttpPost]
        public IActionResult PostEmployeeOfficeAddition(EmployeeOfficeAddition model)
        {
            return Ok(repo.PostEmployeeOfficeAddition(model));
        }

        [HttpPost]
        public IActionResult DeleteEmployeeOfficeAddition(int id)
        {
            return Ok(repo.DeleteEmployeeOfficeAddition(id));
        }
        #endregion
    }
}