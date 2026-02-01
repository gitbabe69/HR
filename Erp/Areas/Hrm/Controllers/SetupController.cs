using Erp.Models;
using ErpSystem;
using Helper;
using Helper.MultiTenancy;
using Hrm;
using Hrm.Models;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Configuration;
using Newtonsoft.Json;
using Newtonsoft.Json.Linq;
using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Net.Http;
using System.Net.NetworkInformation;
using System.Text;
using System.Threading.Tasks;

namespace Erp.Areas.Hrm.Controllers
{
    [Area("hrm")]
    [Authorize]
    [Authorize(Policy = "hrm-user")]
    [Authorize(Policy = "hrm-office")]
    public class SetupController : BaseController
    {
        private readonly HrmRepo repo;
        private readonly DeviceImportRepo drepo;
        private IHostingEnvironment hostingEnvironemnt;
        private readonly HrmSettingRepo sRepo;
        private readonly HttpClient _httpClient;
        private readonly IConfiguration _configuration;
        private readonly SessionData _sessionData;
        private readonly TenantContext _tenant;
        private readonly SMSHelper _smshelper;

        public SetupController(HrmRepo _repo, IHostingEnvironment _hostingEnvironment, DeviceImportRepo _drepo, HrmSettingRepo _sRepo, IConfiguration configuration,
            SessionData sessionData, HrmUtility permissionUtility, TenantContext tenant, SMSHelper sMSHelper
            ) : base(sessionData, permissionUtility, tenant)
        {
            repo = _repo;
            drepo = _drepo;
            sRepo = _sRepo;
            hostingEnvironemnt = _hostingEnvironment;
            _configuration = configuration;
            _sessionData = sessionData;
            _tenant = tenant;
            _smshelper = sMSHelper;
        }

       
      
        #region Designation
        public JsonResult GetDesignationByLevelId(int? id)
        {
            return Json(repo.GetDesignationByLevelId(id), Utility.JsonSetting);
        }

        public JsonResult GetDesignation()
        {
            return Json(repo.GetDesignation(), Utility.JsonSetting);
        }

        [HttpPost]
        [CheckHrmPermission(Permission = EHrmPermission.MasterDataSetting)]
        public JsonResult PostDesignation(Designation model)
        {
            var resp = repo.PostDesignation(model);
            if (Utility.IsIdentityServerEnabled)
            {
                IdentityServer.IdentityServerHelper.SaveDesignation(model);
            }
            return Json(resp);
        }

        [HttpPost]
        [CheckHrmPermission(Permission = EHrmPermission.MasterDataSetting)]
        public JsonResult DeleteDesignation(int id)
        {
            return Json(repo.DeleteDesignation(id));
        }
        #endregion

        #region All Shift Setup

        #region Shift
        public JsonResult GetShift()
        {
            return Json(repo.GetShift(), Utility.JsonSetting);
        }

        [HttpPost]
        [CheckHrmPermission(Permission = EHrmPermission.MasterDataSetting)]
        public JsonResult PostShift(Shift model)
        {
            return Json(repo.PostShift(model));
        }

        [HttpPost]
        [CheckHrmPermission(Permission = EHrmPermission.MasterDataSetting)]
        public JsonResult DeleteShift(int id)
        {
            return Json(repo.DeleteShift(id));
        }
        #endregion

        #region Yearly Shift
        public JsonResult GetYearlyShift()
        {
            return Json(repo.GetYearlyShift(), Utility.JsonSetting);
        }

        public JsonResult PostYearlyShift(YearlyShift model)
        {
            var start = DateHelper.GetDate(model.Start);
            var end = DateHelper.GetDate(model.End);
            return Json(repo.PostYearlyShift(model, start, end), Utility.JsonSetting);
        }
        public JsonResult DeleteYearlyShift(int Id)
        {
            return Json(repo.DeleteYearlyShift(Id), Utility.JsonSetting);
        }
        #endregion

        #region Shift Time
        public JsonResult GetShiftTime(int? ShiftId)
        {
            return Json(repo.GetShiftTime(ShiftId), Utility.JsonSetting);
        }
        public IActionResult PostShiftTime(List<ShiftTime> model, int ShiftId)
        {
            foreach (var item in model)
            {
                if (item.IsWeekOff == false && !item.ShiftStartTime.HasValue && !item.ShiftLateInAfter.HasValue && !item.ShiftEndTime.HasValue && !item.ShiftEarlyOutBefore.HasValue)
                {
                    return Ok(new DbResponse { HasError = true, Message = "Must enter time in input field Where Week Day is Not Off." });
                }
            }
            return Json(repo.PostShiftTime(model, ShiftId), Utility.JsonSetting);
        }
        #endregion

        #region Duty Roster Shift
        public IActionResult GetDutyRosterShift()
        {
            return Ok(repo.GetDutyRosterShift());
        }
        [HttpPost]
        [CheckHrmPermission(Permission = EHrmPermission.MasterDataSetting)]
        public IActionResult CreateDutyRosterShift(ShiftDutyRoster model)
        {
            return Ok(repo.CreateDutyRosterShift(model));
        }
        [HttpPost]
        [CheckHrmPermission(Permission = EHrmPermission.MasterDataSetting)]
        public IActionResult DeleteDutyRosterShift(int id)
        {
            return Ok(repo.DeleteDutyRosterShift(id));
        }
        #endregion

        #endregion

        #region Holiday
        public ActionResult GetEmployeeHoliday()
        {
            return Ok(repo.GetEmployeeHoliday(_sessionData.CurrentUser.Id));
        }
        public JsonResult GetHoliday()
        {
            return Json(repo.GetHoliday(), Utility.JsonSetting);
        }

        [HttpPost]
        //[CheckHrmPermission(Permission = EHrmPermission.MasterDataSetting)]
        public JsonResult PostHoliday(Holiday model)
        {
            var start = DateHelper.GetDate(model.FromDate);
            var end = DateHelper.GetDate(model.ToDate);

            if (!repo.HasPermission(EHrmPermission.MasterDataSetting) && repo.HasPermission(EHrmPermission.OfficeAdministrator))
            {
                model.ProvinceId = new List<int>();
                var currentUser = _sessionData.CurrentUser;
                if (currentUser.ProvinceId > 0)
                    model.ProvinceId.Add(currentUser.ProvinceId.Value);

                model.OfficeId = new List<int> { currentUser.OfficeId };
            }

            return Json(repo.PostHoliday(model, start, end));
        }

        [HttpPost]
        //[CheckHrmPermission(Permission = EHrmPermission.MasterDataSetting)]
        public JsonResult DeleteHoliday(int id)
        {
            return Json(repo.DeleteHoliday(id));
        }

        [HttpGet]
        public IActionResult GetPreviousSummerWinterLeaveOfSameYear(int officeId)
        {
            return Ok(repo.GetPreviousSummerWinterLeaveOfSameYear(officeId));
        }

        public IActionResult GetUserInfo()
        {
            return Ok(repo.GetUserInfo());
        }
        #endregion

        #region Department
        public JsonResult GetDepartment()
        {
            return Json(repo.GetDepartment(), Utility.JsonSetting);
        }

        public JsonResult GetDepartmentAll()
        {
            return Json(repo.GetDepartmentAll(), Utility.JsonSetting);
        }

        public IActionResult GetDepartmentAccOffice(int[] oId)
        {
            return Ok(repo.GetDepartmentAccOffice(oId));
        }

        [HttpPost]
        //[CheckHrmPermission(Permission = EHrmPermission.MasterDataSetting)]
        public JsonResult PostDepartment(Department model)
        {
            var resp = repo.PostDepartment(model);
            if (Utility.IsIdentityServerEnabled)
            {
                //call api
                IdentityServer.IdentityServerHelper.SaveDepartment(model);
            }
            return Json(resp);
        }

        [HttpPost]
        public JsonResult DeleteDepartment(int id)
        {
            return Json(repo.DeleteDepartment(id));
        }
        #endregion

        #region ServiceType
        public JsonResult GetServiceType()
        {
            return Json(repo.GetServiceType(), Utility.JsonSetting);
        }

        [HttpPost]
        [CheckHrmPermission(Permission = EHrmPermission.MasterDataSetting)]
        public JsonResult PostServiceType(ServiceType model)
        {
            return Json(repo.PostServiceType(model));
        }

        [HttpPost]
        [CheckHrmPermission(Permission = EHrmPermission.MasterDataSetting)]
        public IActionResult GetServiceTypeLeave(int servicetypeId)
        {
            return Ok(repo.GetServiceTypeLeave(servicetypeId));
        }
        [HttpPost]
        [CheckHrmPermission(Permission = EHrmPermission.EmployeeManagement)]
        public IActionResult PostServiceTypeLeave(List<ServiceTypeLeave> model, int servicetypeId, bool IsDefaultLeave, bool applyInAllEmployee)
        {
            var result = repo.PostServiceTypeLeave(model, servicetypeId, IsDefaultLeave, applyInAllEmployee);
            return Ok(result);
        }

        [HttpPost]
        [CheckHrmPermission(Permission = EHrmPermission.MasterDataSetting)]
        public JsonResult DeleteServiceType(int id)
        {
            return Json(repo.DeleteServiceType(id));
        }

        #endregion

        #region Level
        public JsonResult GetLevel()
        {
            return Json(repo.GetLevel(), Utility.JsonSetting);
        }

        [HttpPost]
        [CheckHrmPermission(Permission = EHrmPermission.MasterDataSetting)]
        public JsonResult PostLevel(Level model)
        {
            return Json(repo.PostLevel(model));
        }

        [HttpPost]
        public JsonResult DeleteLevel(int id)
        {
            return Json(repo.DeleteLevel(id));
        }
        #endregion

        #region Country
        public JsonResult GetCountry()
        {
            return Json(repo.GetCountry(), Utility.JsonSetting);
        }
        #endregion

        #region Province
        public JsonResult GetProvince()
        {
            return Json(repo.GetProvince(), Utility.JsonSetting);
        }
        #endregion

        #region District
        public JsonResult GetDistrict()
        {
            return Json(repo.GetDistrict(), Utility.JsonSetting);
        }
        #endregion

        #region LocalBody
        public JsonResult GetLocalBody()
        {
            return Json(repo.GetLocalBody(), Utility.JsonSetting);
        }
        #endregion

        #region Transfer Type
        public IActionResult GetTransferType()
        {
            return Ok(repo.GetTransferType());
        }

        #endregion

        #region Relation
        public JsonResult GetRelation()
        {
            return Json(repo.GetRelation(), Utility.JsonSetting);
        }
        public JsonResult PostRelation(Relation model)
        {
            return Json(repo.PostRelation(model));
        }
        [HttpPost]
        [CheckHrmPermission(Permission = EHrmPermission.MasterDataSetting)]
        public JsonResult DeleteRelation(int id)
        {
            return Json(repo.DeleteRelation(id));
        }
        #endregion

        #region Religion
        public JsonResult GetReligion()
        {
            return Json(repo.GetReligion(), Utility.JsonSetting);
        }

        [HttpPost]
        [CheckHrmPermission(Permission = EHrmPermission.MasterDataSetting)]
        public JsonResult PostReligion(Religion model)
        {
            return Json(repo.PostReligion(model));
        }

        [HttpPost]
        [CheckHrmPermission(Permission = EHrmPermission.MasterDataSetting)]
        public JsonResult DeleteReligion(int id)
        {
            return Json(repo.DeleteReligion(id));
        }
        #endregion

        #region Caste
        public IActionResult GetCaste()
        {
            return Ok(repo.GetCaste());
        }

        [HttpPost]
        [CheckHrmPermission(Permission = EHrmPermission.MasterDataSetting)]
        public IActionResult PostCaste(Caste model)
        {
            return Ok(repo.PostCaste(model));
        }

        [HttpPost]
        [CheckHrmPermission(Permission = EHrmPermission.MasterDataSetting)]
        public IActionResult DeleteCaste(int id)
        {
            return Ok(repo.DeleteCaste(id));
        }
        #endregion

        #region Qualification
        public JsonResult GetQualification()
        {
            return Json(repo.GetQualification(), Utility.JsonSetting);
        }

        [HttpPost]
        [CheckHrmPermission(Permission = EHrmPermission.MasterDataSetting)]
        public JsonResult PostQualification(Qualification model)
        {
            return Json(repo.PostQualification(model));
        }

        [HttpPost]
        [CheckHrmPermission(Permission = EHrmPermission.MasterDataSetting)]
        public JsonResult DeleteQualification(int id)
        {
            return Json(repo.DeleteQualification(id));
        }
        #endregion

        #region Division
        public JsonResult GetDivision()
        {
            return Json(repo.GetDivision(), Utility.JsonSetting);
        }
        #endregion

        #region LeaveType
        public IActionResult GetLeaveType(int? id)
        {
            return Ok(repo.GetLeaveType(id));
        }

        [HttpPost]
        [CheckHrmPermission(Permission = EHrmPermission.MasterDataSetting)]
        public IActionResult PostLeaveType(LeaveType model)
        {
            return Ok(repo.PostLeaveType(model));
        }

        public IActionResult DeleteLeaveType(int id)
        {
            return Ok(repo.DeleteLeaveType(id));
        }
        #endregion

        #region VisitType
        public IActionResult GetVisitType(int? id)
        {
            return Ok(repo.GetVisitType(id));
        }

        [HttpPost]
        [CheckHrmPermission(Permission = EHrmPermission.MasterDataSetting)]
        public IActionResult PostVisitType(VisitType model)
        {
            return Ok(repo.PostVisitType(model));
        }

        public IActionResult DeleteVisitType(int id)
        {
            return Ok(repo.DeleteVisitType(id));
        }
        #endregion

        #region Fiscal Year
        public IActionResult GetFiscalYear(int? id)
        {
            return Ok(repo.GetFiscalYear(id));
        }


        [HttpPost]
        public IActionResult PostFiscalYear(FiscalYear model)
        {
            var start = DateHelper.GetDate(model.Start);
            var end = DateHelper.GetDate(model.End);
            if (!(start.HasValue && end.HasValue) || (start > end))
            {
                return Ok(new DbResponse { HasError = true, Message = "Invalid date range!." });
            }
            return Ok(repo.PostFiscalYear(model, start, end));
        }

        //public IActionResult DeleteFiscalYear(int id)
        //{
        //    return Ok(repo.DeleteFiscalyear(id));
        //}
        #endregion

        #region Office
        [HttpPost]
        public IActionResult GetAllOffice()
        {
            return Ok(repo.GetOffice(0, null, null));
        }
        //[HttpPost]
        //public IActionResult GetOffice(int? id)
        //{
        //    var result = repo.GetOffice(id);
        //    return Ok(result);
        //}
        [HttpPost]
        public IActionResult GetOffice(int? id, string FromMiti, string ToMiti, int? Year, int? Month)
        {
            DateTime? datefrom = new Nullable<DateTime>();
            DateTime? dateto = new Nullable<DateTime>();

            if (FromMiti != null && ToMiti != null)
            {
                datefrom = DateHelper.GetDate(FromMiti);
                dateto = DateHelper.GetDate(ToMiti);
            }
            else if (Year != null)
            {
                var val = repo.GetFiscalYear(Year).Response.ToString();
                var yearVal = JsonConvert.DeserializeObject<List<FiscalYear>>(val);

                if (Month == null)
                {
                    datefrom = Convert.ToDateTime(yearVal[0].Start);
                    dateto = Convert.ToDateTime(yearVal[0].End);
                }
                else
                {
                    var nmFromDate = DateHelper.GetMiti(Convert.ToDateTime(yearVal[0].Start));
                    var year = Convert.ToInt32(nmFromDate.Substring(0, 4));

                    if (nmFromDate.Substring(5, 2) == "04" && new int?[] { 1, 2, 3 }.Contains(Month))
                        year += 1;

                    datefrom = DateHelper.GetDate(year, Month, 1);
                    dateto = DateHelper.GetDate(year, Month, 0);
                }
            }

            var result = repo.GetOffice(id, datefrom, dateto);
            return Ok(result);
        }
        public IActionResult GetOfficeAccProvince(int[] pId)
        {
            return Ok(repo.GetOfficeAccProvince(pId));
        }
        public IActionResult GetDutyRosterOffice()
        {
            return Ok(repo.GetDutyRosterOffice());
        }

        [HttpPost]
        public IActionResult PostOffice(Office model)
        {
            var resp = repo.PostOffice(model);
            if (resp.HasError)
                return Ok(resp);

            if (Utility.IsIdentityServerEnabled)
            {
                model.Id = (int)resp.Response;
                IdentityServer.IdentityServerHelper.SaveOffice(model);
            }

            var office = repo.GetOffice((int)resp.Response, null, null);
            return Ok(office);
        }
        [HttpPost]
        public IActionResult PostOfficeDepartLink(Office model)
        {
            
            return Ok(repo.PostOfficeDepartLink(model));
        }

        public IActionResult DeleteOffice(int id)
        {
            return Ok(repo.DeleteOffice(id));
        }
        #endregion

        #region Office Device
        public IActionResult GetOfficeDevice(int? id)
        {
            return Ok(repo.GetOfficeDevice(id));
        }
        public IActionResult GetOfficeDeviceAccOffice(int oId)
        {
            return Ok(repo.GetOfficeDeviceAccOffice(oId));
        }

        [HttpPost]
        public async Task<IActionResult> PostOfficeDevice(Device model)
        {
            var  repoResult = repo.PostOfficeDevice(model);
          
            if(repoResult is DbResponse dbRes && dbRes.HasError)
            {
                return Ok(repoResult);

            }

            string baseUrl = string.Empty;
            string hostOfficeUrl = string.Empty;

            if (_configuration["UseMultiTenancy"]?.ToLower() == "true")
            {
                baseUrl = _tenant.AutopushApi;
                hostOfficeUrl = _tenant.OfficeUrl;
            }
            else
            {
                baseUrl = _configuration.GetValue<string>("AutoPush:AutopushApi");
                hostOfficeUrl = _configuration.GetValue<string>("AutoPush:OfficeUrl");
            }

            if (!string.IsNullOrEmpty(model.DeviceSerialNo) && !string.IsNullOrEmpty(baseUrl))
            {
                using (var client = new HttpClient())
                {

                    client.BaseAddress = new Uri(baseUrl);
                    using (var formData = new MultipartFormDataContent())
                    {
                        formData.Add(new StringContent(model.DeviceSerialNo), "deviceSerialNo");
                        formData.Add(new StringContent(hostOfficeUrl), "DeviceOfficeUrl");
                        model.Remarks = model.OfficeName;
                        formData.Add(new StringContent(model.Remarks ?? ""), "remarks");
                        formData.Add(new StringContent(model.DeviceName ?? ""), "DeviceName");
                        var response = await client.PostAsync("api/Api/PostOffDeviceAP", formData);

                        if (response.IsSuccessStatusCode)
                            return Ok(await response.Content.ReadAsStringAsync());
                        else
                            return StatusCode((int)response.StatusCode, await response.Content.ReadAsStringAsync());
                    }
                }
            }
            return Ok(repoResult);
        }

        public IActionResult DeleteOfficeDevice(int id)
        {
            return Ok(repo.DeleteOfficeDevice(id));
        }

        [HttpPost]
        public JsonResult GetOfficeDeviceStatus(string deviceIp)
        {
            string ipStatus = "";
            Ping pingSender = new Ping();
            PingOptions options = new PingOptions();
            // Use the default Ttl value which is 128, 
            // but change the fragmentation behavior.
            options.DontFragment = true;
            // Create a buffer of 32 bytes of data to be transmitted. 
            string data = "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa";
            byte[] buffer = System.Text.Encoding.ASCII.GetBytes(data);
            int timeout = 120;
            PingReply reply = pingSender.Send(deviceIp, timeout, buffer);
            if (reply.Status == IPStatus.Success)
            {
                ipStatus = "On";
            }
            else
            {
                ipStatus = "Off";
            }
            return Json(ipStatus);
        }
        #endregion

        #region SMS

        #region SMS Setting
        public IActionResult GetSMSSetting()
        {
            return Ok(repo.GetSMSSetting());
        }

        [HttpPost]
        [CheckHrmPermission(Permission = EHrmPermission.Administrator)]
        [CheckHrmPermission(Permission = EHrmPermission.UserManagement)]
        public IActionResult PostSMSSetting(SmsSetting model)
        {
            return Ok(repo.PostSMSSetting(model));
        }

        [HttpPost]
        public IActionResult SendSms(int GroupId, string AddContact, string Text)
        {
            var contactNumber = repo.GetSMSGroupMemberContact(GroupId);
            var numbers = string.Join(',', contactNumber.Where(x => !string.IsNullOrEmpty(x.MobileNo)).Select(x => x.MobileNo).ToList());
            if (!string.IsNullOrEmpty(AddContact))
            {
                numbers += "," + AddContact;
            }
            _smshelper.SendSMS(numbers, Text);
            return Ok();
        }
        #endregion

        #region SMS Group
        public IActionResult GetSMSGroup()
        {
            return Ok(repo.GetSMSGroup());
        }

        [HttpPost]
        [CheckHrmPermission(Permission = EHrmPermission.Administrator)]
        [CheckHrmPermission(Permission = EHrmPermission.UserManagement)]
        public IActionResult PostSMSGroup(SmsGroup model)
        {
            return Ok(repo.PostSMSGroup(model));
        }

        [HttpPost]
        public IActionResult DeleteSMSGroup(int id)
        {
            return Ok(repo.DeleteSMSGroup(id));
        }

        #endregion

        #region SMS Group Member
        public IActionResult GetSMSGroupMember()
        {
            return Ok(repo.GetSMSGroupMember());
        }

        [HttpPost]
        [CheckHrmPermission(Permission = EHrmPermission.Administrator)]
        [CheckHrmPermission(Permission = EHrmPermission.UserManagement)]
        public IActionResult PostSMSGroupMember(SmsGroupMember model)
        {
            return Ok(repo.PostSMSGroupMember(model));
        }

        [HttpPost]
        public IActionResult DeleteSMSGroupMember(int id)
        {
            return Ok(repo.DeleteSMSGroupMember(id));
        }

        #endregion

        #endregion

        #region Office Device Data
        public IActionResult GetOfficeDeviceData(int OfficeId, int? DeviceTypeId)
        {
            return (Ok(repo.GetOfficeDeviceData(OfficeId, DeviceTypeId)));
        }
        [HttpPost]
        [RequestSizeLimit(104857600)]
        public IActionResult UploadDeviceDate(int deviceId, IFormFile deviceDataJson)
        {
            try
            {
                var val = (DbResponse)repo.GetOfficeDevice(deviceId);
                var officeDeviceDetail = JsonConvert.DeserializeObject<List<Device>>(val.Response.ToString());
                var officeId = officeDeviceDetail[0].OfficeId;
                var deviceIp = officeDeviceDetail[0].DeviceIp;
                var tenantName = _tenant.Name; 
                List<LogDataBLL> data = new List<LogDataBLL>();
                var path = "";
                String message = "";
                var file = deviceDataJson;
                string fname = file.FileName;
                string folderName = $"MultiUpload/{tenantName}/Uploads\\DevicedataFiles";
                var todayDate = DateMiti.GetDateMiti.GetMiti(DateTime.Now);
                var split = todayDate.Split('/');
                var miti = split[0] + '-' + split[1] + '-' + split[2];

                var fileExtension = Path.GetExtension(fname);

                if (fileExtension == ".json")
                {
                    string fileName = $"{miti}{deviceId}.json";
                    string webRootPath = hostingEnvironemnt.WebRootPath;
                    path = Path.Combine(webRootPath, folderName, fileName);
                }
                if (fileExtension == ".dat")
                {
                    string fileName = $"{miti}{deviceId}.dat";
                    string webRootPath = hostingEnvironemnt.WebRootPath;
                    path = Path.Combine(webRootPath, folderName, fileName);
                }
                using (var stream = new FileStream(path, FileMode.Create))
                {
                    deviceDataJson.CopyTo(stream);
                }
                var json_dat = System.IO.File.ReadAllText(path);
                if (fileExtension == ".json")
                {
                    data = JsonConvert.DeserializeObject<List<LogDataBLL>>(json_dat);
                    foreach (var item in data)
                    {
                        item.IpAddress = deviceIp;
                        item.OfficeId = officeId;
                        item.OfficeDeviceId = deviceId;
                    }
                }
                if (fileExtension == ".dat")
                {
                    string[] rowData = json_dat.Split(new string[] { "\r\n" }, StringSplitOptions.RemoveEmptyEntries);
                    foreach (string line in rowData)
                    {
                        string[] datData = line.Trim().Split(new string[] { "\t" }, StringSplitOptions.RemoveEmptyEntries);
                        DateTime dateGet = Convert.ToDateTime(datData[1]);

                        LogDataBLL record = new LogDataBLL();
                        record.EnrollNumber = datData[0];
                        record.dwYear = dateGet.Year;
                        record.dwMonth = dateGet.Month;
                        record.dwDay = dateGet.Day;
                        record.dwHour = dateGet.Hour;
                        record.dwMinute = dateGet.Minute;
                        record.dwSecond = dateGet.Second;
                        record.IpAddress = deviceIp;
                        record.OfficeId = officeId;
                        record.OfficeDeviceId = deviceId;
                        data.Add(record);
                    }
                }
                if (data.Any())
                {
                    drepo.SaveLogDataBatch(data, out message);
                }

                else
                {
                    return Json("There is no Data in the File!");
                }
                return Json(message);
            }
            catch (Exception ex)
            {
                return Json("Error occurred. Error details: " + ex.Message);
            }
        }
        #endregion

        #region Assign Employee Leave
        public IActionResult GetAssignEmployeeLeave(int year, int officeId, int departmentId, int serviceTypeId, int levelId, int designationId)
        {
            //var val = repo.GetFiscalYear(year).Response.ToString();
            //var yearVal = JsonConvert.DeserializeObject<List<FiscalYear>>(val);

            //var datefrom = Convert.ToDateTime(yearVal[0].Start);
            //var dateto = Convert.ToDateTime(yearVal[0].End);
            return Ok(repo.GetAssignEmployeeLeave(year, officeId, departmentId, serviceTypeId, levelId, designationId));
        }

        [HttpPost]
        // [RequestSizeLimit(104857600)]
        public JsonResult PostAssignEmployeeLeave(List<AssignEmployeeLeave> assignemployeeleave)
        {
            var result = repo.PostAssignEmployeeLeave(assignemployeeleave);
            return Json(result);
        }
        #endregion

        #region Data Transfer
        public IActionResult DataTransfer(int ActiveYear, int TransferYear)
        {
            repo.DataTransfer(ActiveYear, TransferYear);
            HttpContext.SignOutAsync(CookieAuthenticationDefaults.AuthenticationScheme);
            return Ok();
        }
        #endregion

        #region Duty Roster Setup
        //public IActionResult GetEmployeeDutyRosterShifts(int officeId, string fromDate, string toDate)
        //{
        //    return Ok(repo.GetEmployeeDutyRosterShifts(officeId, fromDate, toDate));
        //}
        public IActionResult GetEmployeeDutyRosterShifts(int officeId, string fromDate, string toDate, int departmentId, int serviceTypeId, int levelId, int designationId)
        {
            return Ok(repo.GetEmployeeDutyRosterShifts(officeId, fromDate, toDate, departmentId, serviceTypeId, levelId, designationId));
        }
        public IActionResult SaveDutyRoster(List<DutyRoster> model, DateTime startDate, DateTime endDate)
        {
            return Ok(repo.SaveDutyRoster(model, startDate, endDate));
        }
        #endregion

        #region DarbandiService
        public IActionResult GetDarbandiService(int? id)
        {
            return Ok(repo.GetDarbandiService(id));
        }

        [HttpPost]
        [CheckHrmPermission(Permission = EHrmPermission.MasterDataSetting)]
        public IActionResult PostDarbandiService(DarbandiService model)
        {
            return Ok(repo.PostDarbandiService(model));
        }

        [HttpPost]
        public IActionResult DeleteDarbandiService(int id)
        {
            return Ok(repo.DeleteDarbandiService(id));
        }
        #endregion

        #region DarbandiGroup
        public IActionResult GetDarbandiGroupByDarbandiServiceId(int id)
        {
            return Ok(repo.GetDarbandiGroupByDarbandiServiceId(id));
        }

        public IActionResult GetDarbandiGroup(int? id)
        {
            return Ok(repo.GetDarbandiGroup(id));
        }

        [HttpPost]
        [CheckHrmPermission(Permission = EHrmPermission.MasterDataSetting)]
        public IActionResult PostDarbandiGroup(DarbandiGroup model)
        {
            return Ok(repo.PostDarbandiGroup(model));
        }

        [HttpPost]
        [CheckHrmPermission(Permission = EHrmPermission.MasterDataSetting)]
        public IActionResult DeleteDarbandiGroup(int id)
        {
            return Ok(repo.DeleteDarbandiGroup(id));
        }
        #endregion

        #region Email Setting
        public IActionResult GetEmailSetting(int? id)
        {
            return Ok(repo.GetEmailSetting(id));
        }

        public IActionResult PostEmailSetting(EmailSetting model)
        {
            return Json(repo.PostEmailSetting(model));
        }

        //public IActionResult DeleteEmailSetting(int Id)
        //{
        //    return Ok(repo.DeleteEmailSetting(Id));
        //}        

        public IActionResult SendEmail(int? LAId, int? FEId, int? FAId, int? VAId, bool? ForApproved, bool? ForNotify, bool? ForRecommend,
            int? Id, int? NotificationBy, int? NotificationStatus, int? NotificationTo, string Title, string Description)
        {
            var emailsms = JsonConvert.DeserializeObject<List<GlobalSettings>>((string)sRepo.GetGlobalSettings()).FirstOrDefault();
            //var detailOfNotification = repo.GetInfoNotificationTo(LAId, FEId, FAId, VAId);
            //GlobalSettings emailsms = sRepo.GetGlobalSettings();
            if (emailsms.IsEmailNotificationApplicable || emailsms.IsSMSNotificationApplicable)
            {
                var smtpDetail = repo.GetInfoForEmail();
                var data = repo.GetInfoForEmail(LAId, FEId, FAId, VAId);
                var subject = "";
                var body = "";
                //For Suryodaya
                var body1 = "";
                var subjectToReApp = "";
                var bodyToReApp = "";
                var bodyToReApp1 = "";
                if (NotificationStatus == 3)
                {
                    if (ForRecommend == true)
                    {
                        if (LAId != null)
                        {
                            subject = "विदा- सिफारिसकर्ता बाट अस्वीकृत";
                            body = "विदा- सिफारिसकर्ता बाट अस्वीकृत" + ',' + DateHelper.GetMiti(data[0].LaDateFrom) + " देखि " + DateHelper.GetMiti(data[0].LaDateTo) + " सम्म को सिफारिसकर्ता बाटा अस्वीकृत भएको छ। ";
                            body1 = data[0].EmployeeName + " leave from " + DateHelper.GetMiti(data[0].LaDateFrom) + " to " + DateHelper.GetMiti(data[0].LaDateTo) + " has been rejected";
                        }
                        if (VAId != null)
                        {
                            subject = "काज- सिफारिसकर्ता बाट अस्वीकृत";
                            body = "काज- सिफारिसकर्ता बाट अस्वीकृत" + ',' + DateHelper.GetMiti(data[0].VaDateFrom) + " देखि " + DateHelper.GetMiti(data[0].VaDateFrom) + " सम्म को सिफारिसकर्ता बाटा अस्वीकृत भएको छ।";
                            body1 = data[0].EmployeeName + " Visit from " + DateHelper.GetMiti(data[0].VaDateFrom) + " to " + DateHelper.GetMiti(data[0].VaDateFrom) + " has been rejected";
                        }

                        if (FEId != null)
                        {
                            subject = "हाजिरी छुटेको- सिफारिसकर्ता बाट अस्वीकृत";
                            body = "हाजिरी छुटेको- सिफारिसकर्ता बाट अस्वीकृत" + ',' + DateHelper.GetMiti(data[0].FeForgotDate) + "गते" + data[0].FeForgotTime + " समय को सिफारिसकर्ता बाटा अस्वीकृत भएको छ। ";
                            body1 = data[0].EmployeeName + " Missing Attendance on " + DateHelper.GetMiti(data[0].FeForgotDate) + " at " + data[0].FeForgotTime + " has been rejected";
                        }
                        if (FAId != null)
                        {
                            subject = "क्षेत्र भ्रमण- सिफारिसकर्ता बाट अस्वीकृत";
                            body = "क्षेत्र भ्रमण- सिफारिसकर्ता बाट अस्वीकृत" + ',' + DateHelper.GetMiti(data[0].FaFieldDate) + " गते " + data[0].FaTimeFrom + " देखि " + data[0].FaTimeTo + " समयसम्म को स्वीकृतकर्ता बाटा अस्वीकृत भएको छ।";
                            body1 = data[0].EmployeeName + " Field Visit on " + DateHelper.GetMiti(data[0].FaFieldDate) + " from " + data[0].FaTimeFrom + " to " + data[0].FaTimeTo + " has been rejected";
                        }
                    }
                    if (ForApproved == true)
                    {
                        if (LAId != null)
                        {
                            subject = "विदा- स्वीकृतकर्ता बाट अस्वीकृत";
                            body = "विदा- स्वीकृतकर्ता बाट अस्वीकृत" + ',' + DateHelper.GetMiti(data[0].LaDateFrom) + " देखि " + DateHelper.GetMiti(data[0].LaDateTo) + " सम्म को सिफारिसकर्ता बाटा अस्वीकृत भएको छ। ";
                            body1 = data[0].EmployeeName + " leave from " + DateHelper.GetMiti(data[0].LaDateFrom) + " to " + DateHelper.GetMiti(data[0].LaDateTo) + " has been rejected";
                        }
                        if (VAId != null)
                        {
                            subject = "काज- स्वीकृतकर्ता बाट अस्वीकृत";
                            body = "काज- स्वीकृतकर्ता बाट अस्वीकृत" + ',' + DateHelper.GetMiti(data[0].VaDateFrom) + " देखि " + DateHelper.GetMiti(data[0].VaDateFrom) + " सम्म को सिफारिसकर्ता बाटा अस्वीकृत भएको छ।";
                            body1 = data[0].EmployeeName + " Visit from " + DateHelper.GetMiti(data[0].VaDateFrom) + " to " + DateHelper.GetMiti(data[0].VaDateFrom) + " has been rejected";
                        }
                        if (FEId != null)
                        {
                            subject = "हाजिरी छुटेको- स्वीकृतकर्ता बाट अस्वीकृत";
                            body = "हाजिरी छुटेको- स्वीकृतकर्ता बाट अस्वीकृत" + ',' + DateHelper.GetMiti(data[0].FeForgotDate) + "गते" + data[0].FeForgotTime + " समय को सिफारिसकर्ता बाटा अस्वीकृत भएको छ। ";
                            body1 = data[0].EmployeeName + " Missing Attendance on " + DateHelper.GetMiti(data[0].FeForgotDate) + " at " + data[0].FeForgotTime + " has been rejected";

                        }
                        if (FAId != null)
                        {
                            subject = "क्षेत्र भ्रमण- स्वीकृतकर्ता बाट अस्वीकृत";
                            body = "क्षेत्र भ्रमण- स्वीकृतकर्ता बाट अस्वीकृत" + ',' + DateHelper.GetMiti(data[0].FaFieldDate) + " गते " + data[0].FaTimeFrom + " देखि " + data[0].FaTimeTo + " समयसम्म को स्वीकृतकर्ता बाटा अस्वीकृत भएको छ।";
                            body1 = data[0].EmployeeName + " Field Visit on " + DateHelper.GetMiti(data[0].FaFieldDate) + " from " + data[0].FaTimeFrom + " to " + data[0].FaTimeTo + " has been rejected";

                        }
                    }
                }
                if (NotificationStatus == 2)
                {
                    if (ForRecommend == true)
                    {
                        if (LAId != null)
                        {
                            subject = "विदा- सिफारिसकर्ता बाट स्विकृत";
                            body = "विदा- सिफारिसकर्ता बाट स्विकृत" + ',' + DateHelper.GetMiti(data[0].LaDateFrom) + " देखि " + DateHelper.GetMiti(data[0].LaDateTo) + " सम्म को सिफारिसकर्ता बाटा स्विकृत भएको छ। ";
                        }
                        if (VAId != null)
                        {
                            subject = "काज- सिफारिसकर्ता बाट स्विकृत";
                            body = "काज- सिफारिसकर्ता बाट स्विकृत" + ',' + DateHelper.GetMiti(data[0].VaDateFrom) + " देखि " + DateHelper.GetMiti(data[0].VaDateFrom) + "सम्म को सिफारिसकर्ता बाटा स्विकृत भएको छ।";
                        }
                        if (FEId != null)
                        {
                            subject = "हाजिरी छुटेको- सिफारिसकर्ता बाट स्विकृत";
                            body = "हाजिरी छुटेको- सिफारिसकर्ता बाट स्विकृत" + ',' + DateHelper.GetMiti(data[0].FeForgotDate) + "गते" + data[0].FeForgotTime + " समय को सिफारिसकर्ता बाटा स्विकृत भएको छ। ";
                        }
                        if (FAId != null)
                        {
                            subject = "क्षेत्र भ्रमण- सिफारिसकर्ता बाट स्विकृत";
                            body = "क्षेत्र भ्रमण- सिफारिसकर्ता बाट स्विकृत" + ',' + DateHelper.GetMiti(data[0].FaFieldDate) + " गते " + data[0].FaTimeFrom + " देखि " + data[0].FaTimeTo + "समयसम्म को सिफारिसकर्ता बाटा स्विकृत भएको छ।";
                        }
                    }
                    if (ForApproved == true)
                    {
                        if (LAId != null)
                        {
                            subject = "विदा- स्वीकृतकर्ता बाट स्विकृत";
                            body = "विदा- स्वीकृतकर्ता बाट स्विकृत" + ',' + DateHelper.GetMiti(data[0].LaDateFrom) + " देखि " + DateHelper.GetMiti(data[0].LaDateTo) + " सम्म को सिफारिसकर्ता बाटा स्विकृत भएको छ। ";
                            body1 = "Leave approved from " + DateHelper.GetMiti(data[0].LaDateFrom) + " to " + DateHelper.GetMiti(data[0].LaDateTo);
                        }
                        if (VAId != null)
                        {
                            subject = "काज- स्वीकृतकर्ता बाट स्विकृत";
                            body = "काज- स्वीकृतकर्ता बाट स्विकृत" + ',' + DateHelper.GetMiti(data[0].VaDateFrom) + " देखि " + DateHelper.GetMiti(data[0].VaDateFrom) + "सम्म को सिफारिसकर्ता बाटा स्विकृत भएको छ।";
                            body1 = "TO approved from " + DateHelper.GetMiti(data[0].VaDateFrom) + " to " + DateHelper.GetMiti(data[0].VaDateFrom);

                        }
                        if (FEId != null)
                        {
                            subject = "हाजिरी छुटेको- स्वीकृतकर्ता बाट स्विकृत";
                            body = "हाजिरी छुटेको- स्वीकृतकर्ता बाट स्विकृत" + ',' + DateHelper.GetMiti(data[0].FeForgotDate) + "गते" + data[0].FeForgotTime + " समय को सिफारिसकर्ता बाटा स्विकृत भएको छ। ";
                            body1 = "Missing Attendance approved for " + DateHelper.GetMiti(data[0].FeForgotDate) + " at " + data[0].FeForgotTime;
                        }
                        if (FAId != null)
                        {
                            subject = "क्षेत्र भ्रमण- स्वीकृतकर्ता बाट स्विकृत";
                            body = "क्षेत्र भ्रमण- स्वीकृतकर्ता बाट स्विकृत" + ',' + DateHelper.GetMiti(data[0].FaFieldDate) + " गते " + data[0].FaTimeFrom + " देखि " + data[0].FaTimeTo + "समयसम्म को सिफारिसकर्ता बाटा स्विकृत भएको छ।";
                            body1 = "Field Visit approved for date " + DateHelper.GetMiti(data[0].FaFieldDate) + " from time " + data[0].FaTimeFrom + " to " + data[0].FaTimeTo;
                        }
                    }
                }
                if (NotificationStatus == null && data[0].NotificationStatus == null)
                {
                    if (LAId != null)
                    {
                        subject = "विदा- स्वीकृतकर्ता बाट स्विकृत";
                        body = "विदा- स्वीकृतकर्ता बाट स्विकृत" + ',' + DateHelper.GetMiti(data[0].LaDateFrom) + " देखि " + DateHelper.GetMiti(data[0].LaDateTo) + " सम्म को सिफारिसकर्ता बाटा स्विकृत भएको छ। ";
                        body1 = "Leave approved from " + DateHelper.GetMiti(data[0].LaDateFrom) + " to " + DateHelper.GetMiti(data[0].LaDateTo);
                    }
                    if (VAId != null)
                    {
                        subject = "काज- स्वीकृतकर्ता बाट स्विकृत";
                        body = "काज- स्वीकृतकर्ता बाट स्विकृत" + ',' + DateHelper.GetMiti(data[0].VaDateFrom) + " देखि " + DateHelper.GetMiti(data[0].VaDateFrom) + "सम्म को सिफारिसकर्ता बाटा स्विकृत भएको छ।";
                        body1 = "TO approved from date " + DateHelper.GetMiti(data[0].VaDateFrom) + " to " + DateHelper.GetMiti(data[0].VaDateFrom);
                    }
                    if (FEId != null)
                    {
                        subject = "हाजिरी छुटेको- स्वीकृतकर्ता बाट स्विकृत";
                        body = "हाजिरी छुटेको- स्वीकृतकर्ता बाट स्विकृत" + ',' + DateHelper.GetMiti(data[0].FeForgotDate) + "गते" + data[0].FeForgotTime + " समय को सिफारिसकर्ता बाटा स्विकृत भएको छ। ";
                        body1 = "Missing Attendance approved for date " + DateHelper.GetMiti(data[0].FeForgotDate) + " at " + data[0].FeForgotTime;
                    }
                    if (FAId != null)
                    {
                        subject = "क्षेत्र भ्रमण- स्वीकृतकर्ता बाट स्विकृत";
                        body = "क्षेत्र भ्रमण- स्वीकृतकर्ता बाट स्विकृत" + ',' + DateHelper.GetMiti(data[0].FaFieldDate) + " गते " + data[0].FaTimeFrom + " देखि " + data[0].FaTimeTo + "समयसम्म को सिफारिसकर्ता बाटा स्विकृत भएको छ।";
                        body1 = "Field Visit approved for date " + DateHelper.GetMiti(data[0].FaFieldDate) + " from time " + data[0].FaTimeFrom + " to " + data[0].FaTimeTo;
                    }
                }

                //For Sms And Email To Recommender and Approver
                if (data[0].NotificationStatus == 1)
                {
                    if (LAId != null)
                    {
                        subjectToReApp = "विदा- निवेदकबाट विदाको माग";
                        bodyToReApp = "विदा-" + data[0].EmployeeName + "ले (" + DateHelper.GetMiti(data[0].LaDateFrom) + "-" + DateHelper.GetMiti(data[0].LaDateTo) + ')' + data[0].LeaveTypeName + "को माग भएको छ। ";
                        bodyToReApp1 = data[0].EmployeeName + " has requested for leave " + '(' + DateHelper.GetMiti(data[0].LaDateFrom) + "-" + DateHelper.GetMiti(data[0].LaDateTo) + ')';
                    }
                    if (VAId != null)
                    {
                        subjectToReApp = "काज- निवेदकबाट काजको माग";
                        bodyToReApp = "काज-" + data[0].EmployeeName + "ले (" + DateHelper.GetMiti(data[0].VaDateFrom) + "-" + DateHelper.GetMiti(data[0].VaDateFrom) + ')' + data[0].VisitTypeName + "को माग भएको छ।";
                        bodyToReApp1 = data[0].EmployeeName + " requested for TO " + '(' + DateHelper.GetMiti(data[0].VaDateFrom) + "-" + DateHelper.GetMiti(data[0].VaDateFrom) + ')';
                    }
                    if (FEId != null)
                    {
                        subjectToReApp = "हाजिरी छुटेको- निवेदकबाट हाजिरी छुटेको";
                        bodyToReApp = "हाजिरी छुटेको-" + data[0].EmployeeName + "ले," + DateHelper.GetMiti(data[0].FeForgotDate) + "गते" + data[0].FeForgotTime + " समय हाजिरी छुटेको आवेदन भएको छ। ";
                        bodyToReApp1 = data[0].EmployeeName + " requested for missing attendance " + '(' + DateHelper.GetMiti(data[0].FeForgotDate) + "-" + data[0].FeForgotTime + ')';
                    }
                    if (FAId != null)
                    {
                        subjectToReApp = "क्षेत्र भ्रमण- निवेदकबाट क्षेत्र भ्रमण माग";
                        bodyToReApp = "क्षेत्र भ्रमण-" + data[0].EmployeeName + "ले," + DateHelper.GetMiti(data[0].FaFieldDate) + " गते " + data[0].FaTimeFrom + " देखि " + data[0].FaTimeTo + " समयसम्म को क्षेत्र भ्रमणको माग भएको छ।";
                        bodyToReApp1 = data[0].EmployeeName + " requested for field visit " + DateHelper.GetMiti(data[0].FaFieldDate) + " from " + data[0].FaTimeFrom + " to " +data[0].FaTimeTo;
                    }
                }

                // For Direct Posting
                if (data[0].NotificationStatus == 0)
                {
                    if (LAId != null)
                    {
                        subject = "विदा- स्वीकृतकर्ता बाट स्विकृत";
                        body = "विदा- स्वीकृतकर्ता बाट स्विकृत" + ',' + DateHelper.GetMiti(data[0].LaDateFrom) + " देखि " + DateHelper.GetMiti(data[0].LaDateTo) + " सम्म को सिफारिसकर्ता बाटा स्विकृत भएको छ। ";
                        body1 = "Leave approved from " + DateHelper.GetMiti(data[0].LaDateFrom) + " to " + DateHelper.GetMiti(data[0].LaDateTo);
                    }
                    if (VAId != null)
                    {
                        subject = "काज- स्वीकृतकर्ता बाट स्विकृत";
                        body = "काज- स्वीकृतकर्ता बाट स्विकृत" + ',' + DateHelper.GetMiti(data[0].VaDateFrom) + " देखि " + DateHelper.GetMiti(data[0].VaDateFrom) + "सम्म को सिफारिसकर्ता बाटा स्विकृत भएको छ।";
                        body1 = "TO approved from " + DateHelper.GetMiti(data[0].VaDateFrom) + " to " + DateHelper.GetMiti(data[0].VaDateFrom);
                    }
                    if (FEId != null)
                    {
                        subject = "हाजिरी छुटेको- स्वीकृतकर्ता बाट स्विकृत";
                        body = "हाजिरी छुटेको- स्वीकृतकर्ता बाट स्विकृत" + ',' + DateHelper.GetMiti(data[0].FeForgotDate) + "गते" + data[0].FeForgotTime + " समय को सिफारिसकर्ता बाटा स्विकृत भएको छ। ";
                        body1 = "Missing Attendance approved for " + DateHelper.GetMiti(data[0].FeForgotDate) + " at " + data[0].FeForgotTime;
                    }
                    if (FAId != null)
                    {
                        subject = "क्षेत्र भ्रमण- स्वीकृतकर्ता बाट स्विकृत";
                        body = "क्षेत्र भ्रमण- स्वीकृतकर्ता बाट स्विकृत" + ',' + DateHelper.GetMiti(data[0].FaFieldDate) + " गते " + data[0].FaTimeFrom + " देखि " + data[0].FaTimeTo + "समयसम्म को सिफारिसकर्ता बाटा स्विकृत भएको छ।";
                        body1 = "Field Visit approved for date " + DateHelper.GetMiti(data[0].FaFieldDate) + " from time " + data[0].FaTimeFrom + " to " + data[0].FaTimeTo;
                    }
                }

                if (data[0].NotificationStatus == 1)
                {
                    if (subjectToReApp != null && bodyToReApp != null)
                    {
                        if (emailsms.IsEmailNotificationApplicable)
                            if (emailsms.IsEmailLeaveNotificationApplicable || emailsms.IsEmailVisitNotificationApplicable || emailsms.IsEmailFieldVisitNotificationApplicable || emailsms.IsEmailForgetEntryNotificationApplicable)
                                EmailHelper.SendEmail(data[0].NotificationToEmail, subjectToReApp, bodyToReApp, smtpDetail);
                        if (emailsms.IsSMSNotificationApplicable)
                            if (emailsms.IsSMSLeaveNotificationApplicable || emailsms.IsSMSVisitNotificationApplicable || emailsms.IsSMSFieldVisitNotificationApplicable || emailsms.IsSMSForgetEntryNotificationApplicable)
                                _smshelper.SendSMS(data[0].NotificationToMobileNo, bodyToReApp); //bodyToReApp1
                    }
                }
                if (NotificationStatus == 2 || NotificationStatus == 3 || NotificationStatus == null || NotificationStatus == 0)
                {
                    if (subject != "" && body != "")
                    {
                        if (emailsms.IsEmailNotificationApplicable)
                            if (emailsms.IsEmailLeaveNotificationApplicable || emailsms.IsEmailVisitNotificationApplicable || emailsms.IsEmailFieldVisitNotificationApplicable || emailsms.IsEmailForgetEntryNotificationApplicable)
                                EmailHelper.SendEmail(data[0].Email, subject, body, smtpDetail);
                        if (emailsms.IsSMSNotificationApplicable)
                            if (emailsms.IsSMSLeaveNotificationApplicable || emailsms.IsSMSVisitNotificationApplicable || emailsms.IsSMSFieldVisitNotificationApplicable || emailsms.IsSMSForgetEntryNotificationApplicable)
                                _smshelper.SendSMS(data[0].MobileNo, body1);
                    }
                }
            }

            return Ok();
        }


        public IActionResult SendEmailMultiple(List<EmailData> DataMail, int? NotificationStatus)
        {
            var emailsms = JsonConvert.DeserializeObject<List<GlobalSettings>>((string)sRepo.GetGlobalSettings()).FirstOrDefault();
            SendEmail firstEmailDetail = new SendEmail();
            var DataMail1 = DataMail.FirstOrDefault();
            var subjectToReApp = "";
            var bodyToReApp = "";
            var smtpDetail = repo.GetInfoForEmail();
            //GlobalSettings emailsms = sRepo.GetGlobalSettings();
            List<SendEmailMultiple> list = new List<SendEmailMultiple>();
            if (emailsms.IsEmailNotificationApplicable || emailsms.IsSMSNotificationApplicable)
            {
                foreach (var item in DataMail)
                {
                    var data = repo.GetInfoForEmail(item.LAId, item.FEId, item.FAId, item.VAId);
                    if (item.NotificationBy == DataMail1.NotificationBy)
                    {
                        firstEmailDetail = data.FirstOrDefault();
                    }
                    var subject = "";
                    var body = "";
                    if (NotificationStatus == 3)
                    {
                        if (item.ForRecommend == true)
                        {
                            if (item.LAId != null)
                            {
                                subject = "विदा- सिफारिसकर्ता बाटा अस्वीकृत";
                                body = "विदा- सिफारिसकर्ता बाटा अस्वीकृत" + ',' + DateHelper.GetMiti(data[0].LaDateFrom) + " देखि " + DateHelper.GetMiti(data[0].LaDateTo) + " सम्म को सिफारिसकर्ता बाटा अस्वीकृत भएको छ। ";
                            }
                            if (item.VAId != null)
                            {
                                subject = "काज- सिफारिसकर्ता बाटा अस्वीकृत";
                                body = "काज- सिफारिसकर्ता बाटा अस्वीकृत" + ',' + DateHelper.GetMiti(data[0].VaDateFrom) + " देखि " + DateHelper.GetMiti(data[0].VaDateFrom) + " सम्म को सिफारिसकर्ता बाटा अस्वीकृत भएको छ।";
                            }
                            if (item.FEId != null)
                            {
                                subject = "हाजिरी छुटेको- सिफारिसकर्ता बाटा अस्वीकृत";
                                body = "हाजिरी छुटेको- सिफारिसकर्ता बाटा अस्वीकृत" + ',' + DateHelper.GetMiti(data[0].FeForgotDate) + "गते" + data[0].FeForgotTime + " समय को सिफारिसकर्ता बाटा अस्वीकृत भएको छ। ";
                            }
                            if (item.FAId != null)
                            {
                                subject = "क्षेत्र भ्रमण- सिफारिसकर्ता बाटा अस्वीकृत";
                                body = "क्षेत्र भ्रमण- सिफारिसकर्ता बाटा अस्वीकृत" + ',' + DateHelper.GetMiti(data[0].FaFieldDate) + " गते " + data[0].FaTimeFrom + " देखि " + data[0].FaTimeTo + " समयसम्म को स्वीकृतकर्ता बाटा अस्वीकृत भएको छ।";
                            }
                        }
                        if (item.ForRecommend == true)
                        {
                            if (item.LAId != null)
                            {
                                subject = "विदा- स्वीकृतकर्ता बाटा अस्वीकृत";
                                body = "विदा- स्वीकृतकर्ता बाटा अस्वीकृत" + ',' + DateHelper.GetMiti(data[0].LaDateFrom) + " देखि " + DateHelper.GetMiti(data[0].LaDateTo) + " सम्म को सिफारिसकर्ता बाटा अस्वीकृत भएको छ। ";
                            }
                            if (item.VAId != null)
                            {
                                subject = "काज- स्वीकृतकर्ता बाटा अस्वीकृत";
                                body = "काज- स्वीकृतकर्ता बाटा अस्वीकृत" + ',' + DateHelper.GetMiti(data[0].VaDateFrom) + " देखि " + DateHelper.GetMiti(data[0].VaDateFrom) + " सम्म को सिफारिसकर्ता बाटा अस्वीकृत भएको छ।";
                            }
                            if (item.FEId != null)
                            {
                                subject = "हाजिरी छुटेको- स्वीकृतकर्ता बाटा अस्वीकृत";
                                body = "हाजिरी छुटेको- स्वीकृतकर्ता बाटा अस्वीकृत" + ',' + DateHelper.GetMiti(data[0].FeForgotDate) + "गते" + data[0].FeForgotTime + " समय को सिफारिसकर्ता बाटा अस्वीकृत भएको छ। ";
                            }
                            if (item.FAId != null)
                            {
                                subject = "क्षेत्र भ्रमण- स्वीकृतकर्ता बाटा अस्वीकृत";
                                body = "क्षेत्र भ्रमण- स्वीकृतकर्ता बाटा अस्वीकृत" + ',' + DateHelper.GetMiti(data[0].FaFieldDate) + " गते " + data[0].FaTimeFrom + " देखि " + data[0].FaTimeTo + " समयसम्म को स्वीकृतकर्ता बाटा अस्वीकृत भएको छ।";
                            }
                        }
                    }
                    if (NotificationStatus == 2)
                    {
                        if (item.ForRecommend == true)
                        {
                            if (item.LAId != null)
                            {
                                subject = "विदा- सिफारिसकर्ता बाटा स्विकृत";
                                body = "विदा- सिफारिसकर्ता बाटा स्विकृत" + ',' + DateHelper.GetMiti(data[0].LaDateFrom) + " देखि " + DateHelper.GetMiti(data[0].LaDateTo) + " सम्म को सिफारिसकर्ता बाटा स्विकृत भएको छ। ";
                            }
                            if (item.VAId != null)
                            {
                                subject = "काज- सिफारिसकर्ता बाटा स्विकृत";
                                body = "काज- सिफारिसकर्ता बाटा स्विकृत" + ',' + DateHelper.GetMiti(data[0].VaDateFrom) + " देखि " + DateHelper.GetMiti(data[0].VaDateFrom) + "सम्म को सिफारिसकर्ता बाटा स्विकृत भएको छ।";
                            }
                            if (item.FEId != null)
                            {
                                subject = "हाजिरी छुटेको- सिफारिसकर्ता बाटा स्विकृत";
                                body = "हाजिरी छुटेको- सिफारिसकर्ता बाटा स्विकृत" + ',' + DateHelper.GetMiti(data[0].FeForgotDate) + "गते" + data[0].FeForgotTime + " समय को सिफारिसकर्ता बाटा स्विकृत भएको छ। ";
                            }
                            if (item.FAId != null)
                            {
                                subject = "क्षेत्र भ्रमण- सिफारिसकर्ता बाटा स्विकृत";
                                body = "क्षेत्र भ्रमण- सिफारिसकर्ता बाटा स्विकृत" + ',' + DateHelper.GetMiti(data[0].FaFieldDate) + " गते " + data[0].FaTimeFrom + " देखि " + data[0].FaTimeTo + "समयसम्म को सिफारिसकर्ता बाटा स्विकृत भएको छ।";
                            }
                        }
                        if (item.ForApproved == true)
                        {
                            if (item.LAId != null)
                            {
                                subject = "विदा- स्वीकृतकर्ता बाटा स्विकृत";
                                body = "विदा- स्वीकृतकर्ता बाटा स्विकृत" + ',' + DateHelper.GetMiti(data[0].LaDateFrom) + " देखि " + DateHelper.GetMiti(data[0].LaDateTo) + " सम्म को सिफारिसकर्ता बाटा स्विकृत भएको छ। ";
                            }
                            if (item.VAId != null)
                            {
                                subject = "काज- स्वीकृतकर्ता बाटा स्विकृत";
                                body = "काज- स्वीकृतकर्ता बाटा स्विकृत" + ',' + DateHelper.GetMiti(data[0].VaDateFrom) + " देखि " + DateHelper.GetMiti(data[0].VaDateFrom) + "सम्म को सिफारिसकर्ता बाटा स्विकृत भएको छ।";
                            }
                            if (item.FEId != null)
                            {
                                subject = "हाजिरी छुटेको- स्वीकृतकर्ता बाटा स्विकृत";
                                body = "हाजिरी छुटेको- स्वीकृतकर्ता बाटा स्विकृत" + ',' + DateHelper.GetMiti(data[0].FeForgotDate) + "गते" + data[0].FeForgotTime + " समय को सिफारिसकर्ता बाटा स्विकृत भएको छ। ";
                            }
                            if (item.FAId != null)
                            {
                                subject = "क्षेत्र भ्रमण- स्वीकृतकर्ता बाटा स्विकृत";
                                body = "क्षेत्र भ्रमण- स्वीकृतकर्ता बाटा स्विकृत" + ',' + DateHelper.GetMiti(data[0].FaFieldDate) + " गते " + data[0].FaTimeFrom + " देखि " + data[0].FaTimeTo + "समयसम्म को सिफारिसकर्ता बाटा स्विकृत भएको छ।";
                            }
                        }
                    }
                    if (NotificationStatus == null)
                    {

                        if (item.LAId != null)
                        {
                            subject = "विदा- स्वीकृतकर्ता बाटा स्विकृत";
                            body = "विदा- स्वीकृतकर्ता बाटा स्विकृत" + ',' + DateHelper.GetMiti(data[0].LaDateFrom) + " देखि " + DateHelper.GetMiti(data[0].LaDateTo) + " सम्म को सिफारिसकर्ता बाटा स्विकृत भएको छ। ";
                        }
                        if (item.VAId != null)
                        {
                            subject = "काज- स्वीकृतकर्ता बाटा स्विकृत";
                            body = "काज- स्वीकृतकर्ता बाटा स्विकृत" + ',' + DateHelper.GetMiti(data[0].VaDateFrom) + " देखि " + DateHelper.GetMiti(data[0].VaDateFrom) + "सम्म को सिफारिसकर्ता बाटा स्विकृत भएको छ।";
                        }
                        if (item.FEId != null)
                        {
                            subject = "हाजिरी छुटेको- स्वीकृतकर्ता बाटा स्विकृत";
                            body = "हाजिरी छुटेको- स्वीकृतकर्ता बाटा स्विकृत" + ',' + DateHelper.GetMiti(data[0].FeForgotDate) + "गते" + data[0].FeForgotTime + " समय को सिफारिसकर्ता बाटा स्विकृत भएको छ। ";
                        }
                        if (item.FAId != null)
                        {
                            subject = "क्षेत्र भ्रमण- स्वीकृतकर्ता बाटा स्विकृत";
                            body = "क्षेत्र भ्रमण- स्वीकृतकर्ता बाटा स्विकृत" + ',' + DateHelper.GetMiti(data[0].FaFieldDate) + " गते " + data[0].FaTimeFrom + " देखि " + data[0].FaTimeTo + "समयसम्म को सिफारिसकर्ता बाटा स्विकृत भएको छ।";
                        }
                    }

                    if (emailsms.IsEmailNotificationApplicable)
                    {
                        SendEmailMultiple model = new SendEmailMultiple();
                        model.Email = data[0].Email;
                        model.Subject = subject;
                        model.Body = body;
                        model.Type = "Email";
                        list.Add(model);
                    }

                    if (emailsms.IsSMSNotificationApplicable)
                    {
                        SendEmailMultiple model = new SendEmailMultiple();
                        model.Subject = subject;
                        model.MobileNo = data[0].MobileNo;
                        model.Body = body;
                        model.Type = "SMS";
                        list.Add(model);
                    }
                }
                var result = repo.PostSendEmailMultiple(list);
                if (firstEmailDetail.NotificationStatus == 1)
                {

                    subjectToReApp = "नोट- धेरै निवेदकहरुबाट स्वीकृतिको माग";
                    bodyToReApp = "नोट- धेरै निवेदकहरुबाट स्वीकृतिको माग। ";
                    if (subjectToReApp != "" && bodyToReApp != "")
                    {
                        if (emailsms.IsEmailNotificationApplicable)
                            if (emailsms.IsEmailLeaveNotificationApplicable || emailsms.IsEmailVisitNotificationApplicable || emailsms.IsEmailFieldVisitNotificationApplicable || emailsms.IsEmailForgetEntryNotificationApplicable)
                                EmailHelper.SendEmail(firstEmailDetail.NotificationToEmail, subjectToReApp, bodyToReApp, smtpDetail);
                        if (emailsms.IsSMSNotificationApplicable)
                            if (emailsms.IsSMSLeaveNotificationApplicable || emailsms.IsSMSVisitNotificationApplicable || emailsms.IsSMSFieldVisitNotificationApplicable || emailsms.IsSMSForgetEntryNotificationApplicable)
                                _smshelper.SendSMS(firstEmailDetail.NotificationToMobileNo, bodyToReApp);
                    }
                }
            }
            return Ok();
        }
        #endregion

        #region Training Category
        public IActionResult GetTrainingCategory(int? id)
        {
            var data = repo.GetTrainingCategory(id);
            return Ok(data);
        }

        [HttpPost]
        //[CheckHrmPermission(Permission = EHrmPermission.MasterDataSetting)]
        public IActionResult PostTrainingCategory(TrainingCategory model)
        {
            return Ok(repo.PostTrainingCategory(model));
        }

        public IActionResult DeleteTrainingCategory(int id)
        {
            return Ok(repo.DeleteTrainingCategory(id));
        }
        #endregion

        #region Training
        public IActionResult GetTraining(int? id)
        {
            return Ok(repo.GetTraining(id));
        }
        public IActionResult PostTraining(Training model)
        {
            var start = DateHelper.GetDate(model.DateFrom);
            var end = DateHelper.GetDate(model.DateTo);
            if (!(start.HasValue && end.HasValue) || (start > end))
            {
                return Ok(new DbResponse { HasError = true, Message = "Invalid date range!." });
            }
            return Ok(repo.PostTraining(model, start, end));
        }
        public IActionResult DeleteTraining(int id)
        {
            return Ok(repo.DeleteTraining(id));
        }
        #endregion

        #region Training Detail
        public IActionResult GetTrainingDetails(int? id)
        {
            return Ok(repo.GetTrainingDetails(id));
        }

        public IActionResult PostTrainingDetails(TrainingDetails model)
        {
            return Ok(repo.PostTrainingDetails(model));
        }

        public IActionResult DeleteTrainingDetails(int id)
        {
            return Ok(repo.DeleteTrainingDetails(id));
        }
        #endregion

        #region EmployeeType
        public IActionResult GetEmployeeType()
        {
            return Ok(repo.GetEmployeeType());
        }
        #endregion


        #region Bank
        public IActionResult GetBank()
        {
            
            var bank = repo.GetBank();
            return Ok(bank);
        }
        [HttpPost]
        public IActionResult PostBank(Bank bank)
        {
            bank.UserId = _sessionData.CurrentUser.Id;
            var res=repo.SaveBank(bank);
            return Ok(res);
        }

        [HttpPost]
        public IActionResult DeleteBank(int id)
        {
            var res = repo.DeleteBank(id, _sessionData.CurrentUser.Id);
            return Ok(res);
        }
        #endregion
    }
}