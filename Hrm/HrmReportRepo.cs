using ErpSystem;
using Helper;
using Hrm.Models;
using Microsoft.AspNetCore.Mvc;
using System;
using System.Collections.Generic;
using System.Data;
using System.Data.SqlClient;
using System.Text;

namespace Hrm
{
    public class HrmReportRepo : HrmBase
    {
        private readonly SessionData _sessionData;
        public HrmReportRepo(HrmDatabase db, SessionData sessionData) : base(db)
        {
            _sessionData = sessionData;
        }

        public object GetDailyAttendanceReport(int ServiceTypeId, int DesignationId, int LevelId, DateTime? _date,
            int OfficeId, int DepartmentId, int EmployeeId, int StatusId)
        {
            var p = new SqlParameter[8];
            p[0] = new SqlParameter("@date", _date);
            p[1] = new SqlParameter("@officeId", OfficeId);
            p[2] = new SqlParameter("@employeeId", EmployeeId);
            p[3] = new SqlParameter("@StatusId", StatusId);
            p[4] = new SqlParameter("@departmentId", DepartmentId);
            p[5] = new SqlParameter("@serviceTypeId", ServiceTypeId);
            p[6] = new SqlParameter("@levelId", LevelId);
            p[7] = new SqlParameter("@designationId", DesignationId);
            var result = db.ExecuteScalarString(CommandType.StoredProcedure, "sp_RptAtt_DailyAttendance", p);
            return result;
        }

        public object GetEmployeeAttendanceReport(DateTime? datefrom, DateTime? dateto, int officeId, int employeeId)
        {
            var p = new SqlParameter[4];
            p[0] = new SqlParameter("@fromdate", datefrom);
            p[1] = new SqlParameter("@todate", dateto);
            p[2] = new SqlParameter("@officeId", officeId);
            p[3] = new SqlParameter("@employeeId", employeeId);
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_RptAtt_EmployeeAttendance", p);
            return result;
        }

        public object GeEmployeeInOutReport(DateTime? datefrom, DateTime? dateto, int OfficeId, int? EmployeeId,
                        int? ServiceTypeId, int? DesignationId, int? LevelId, int? DepartmentId, int pageNo)
        {
            var p = new SqlParameter[8];
            p[0] = new SqlParameter("@fromdate", datefrom);
            p[1] = new SqlParameter("@todate", dateto);
            p[2] = new SqlParameter("@officeId", OfficeId);
            p[3] = new SqlParameter("@employeeId", EmployeeId);
            p[4] = new SqlParameter("@serviceTypeId", ServiceTypeId);
            p[5] = new SqlParameter("@designationId", DesignationId);
            p[6] = new SqlParameter("@levelId", LevelId);
            p[7] = new SqlParameter("@departmentId", DepartmentId);
            //p[8] = new SqlParameter("@pageNo", pageNo);
            var result = db.ExecuteScalarString(CommandType.StoredProcedure, "sp_RptAtt_InOut_Monthly", p);
            return result;
        }

        public object GetEmployeePisReport(int officeId, int employeeId)
        {
            var p = new SqlParameter[2];
            p[0] = new SqlParameter("@officeId", officeId);
            p[1] = new SqlParameter("@employeeId", employeeId);

            var result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_RptPis_EmployeeDetails", p);
            return result;
        }
        public object GetDailyWorkingHourMonthlyReport(DateTime? datefrom, DateTime? dateto, int officeId, int employeeId)
        {
            var p = new SqlParameter[4];
            p[0] = new SqlParameter("@fromdate", datefrom);
            p[1] = new SqlParameter("@todate", dateto);
            p[2] = new SqlParameter("@officeId", officeId);
            p[3] = new SqlParameter("@employeeId", employeeId);
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_RptAtt_DailyWorkingHour_Monthly", p);
            return result;
        }
        public object GetPeriodicOtherReport(DateTime? datefrom, DateTime? dateto, int officeId, int employeeId)
        {
            var p = new SqlParameter[4];
            p[0] = new SqlParameter("@fromdate", datefrom);
            p[1] = new SqlParameter("@todate", dateto);
            p[2] = new SqlParameter("@officeId", officeId);
            p[3] = new SqlParameter("@employeeId", employeeId);
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_RptAtt_Periodic_Other", p);
            return result;
        }
        public object GetLeaveOtherReport(DateTime? datefrom, DateTime? dateto, int officeId, int employeeId,
            int? DepartmentId, int? ServiceTypeId, int? LevelId, int? DesignationId)
        {
            var p = new SqlParameter[8];
            p[0] = new SqlParameter("@fromdate", datefrom);
            p[1] = new SqlParameter("@todate", dateto);
            p[2] = new SqlParameter("@officeId", officeId);
            p[3] = new SqlParameter("@departmentId", DepartmentId);
            p[4] = new SqlParameter("@serviceTypeId", ServiceTypeId);
            p[5] = new SqlParameter("@levelId", LevelId);
            p[6] = new SqlParameter("@designationId", DesignationId);
            p[7] = new SqlParameter("@employeeId", employeeId);
            var result = db.ExecuteScalarString(CommandType.StoredProcedure, "sp_RptAtt_Leave_Other", p);
            return result;
        }
        public object GetLeavePerMonthReport(DateTime? datefrom, DateTime? dateto, int officeId, int employeeId,
            int? DepartmentId, int? ServiceTypeId, int? LevelId, int? DesignationId)
        {
            var p = new SqlParameter[8];
            p[0] = new SqlParameter("@fromdate", datefrom);
            p[1] = new SqlParameter("@todate", dateto);
            p[2] = new SqlParameter("@officeId", officeId);
            p[3] = new SqlParameter("@departmentId", DepartmentId);
            p[4] = new SqlParameter("@serviceTypeId", ServiceTypeId);
            p[5] = new SqlParameter("@levelId", LevelId);
            p[6] = new SqlParameter("@designationId", DesignationId);
            p[7] = new SqlParameter("@employeeId", employeeId);
            var result = db.ExecuteScalarString(CommandType.StoredProcedure, "sp_RptAtt_Leave_Per_Month", p);
            return result;
        }
        public object GetVisitOtherReport(DateTime? datefrom, DateTime? dateto, int officeId, int employeeId,
            int? DepartmentId, int? ServiceTypeId, int? LevelId, int? DesignationId)
        {
            var p = new SqlParameter[8];
            p[0] = new SqlParameter("@fromdate", datefrom);
            p[1] = new SqlParameter("@todate", dateto);
            p[2] = new SqlParameter("@officeId", officeId);
            p[3] = new SqlParameter("@departmentId", DepartmentId);
            p[4] = new SqlParameter("@serviceTypeId", ServiceTypeId);
            p[5] = new SqlParameter("@levelId", LevelId);
            p[6] = new SqlParameter("@designationId", DesignationId);
            p[7] = new SqlParameter("@employeeId", employeeId);
            var result = db.ExecuteScalarString(CommandType.StoredProcedure, "sp_RptAtt_Visit_Other", p);
            return result;
        }

        public object GetTimeCalculationMonthlyReport(DateTime? datefrom, DateTime? dateto, int officeId, int employeeId,
            int? DepartmentId, int? ServiceTypeId, int? LevelId, int? DesignationId, int pageNo)
        {
            var p = new SqlParameter[8];
            p[0] = new SqlParameter("@fromdate", datefrom);
            p[1] = new SqlParameter("@todate", dateto);
            p[2] = new SqlParameter("@officeId", officeId);
            p[3] = new SqlParameter("@departmentId", DepartmentId);
            p[4] = new SqlParameter("@serviceTypeId", ServiceTypeId);
            p[5] = new SqlParameter("@levelId", LevelId);
            p[6] = new SqlParameter("@designationId", DesignationId);
            p[7] = new SqlParameter("@employeeId", employeeId);
            //p[8] = new SqlParameter("@pageNo", pageNo);
            var result = db.ExecuteScalarString(CommandType.StoredProcedure, "sp_RptAtt_TimeCalculation_Monthly", p);
            return result;
        }
        public object GetAnnualOtherReport(DateTime? datefrom, DateTime? dateto, int officeId, int employeeId,
           int? DepartmentId, int? ServiceTypeId, int? LevelId, int? DesignationId)
        {
            var p = new SqlParameter[4];
            p[0] = new SqlParameter("@fromdate", datefrom);
            p[1] = new SqlParameter("@todate", dateto);
            p[2] = new SqlParameter("@officeId", officeId);
            //p[3] = new SqlParameter("@departmentId", DepartmentId);
            //p[4] = new SqlParameter("@serviceTypeId", ServiceTypeId);
            //p[5] = new SqlParameter("@levelId", LevelId);
            //p[6] = new SqlParameter("@designationId", DesignationId);
            p[3] = new SqlParameter("@employeeId", employeeId);
            var result = db.ExecuteScalarString(CommandType.StoredProcedure, "sp_RptAtt_Annual_Other", p);
            return result;
        }
        public object GetEmployeeTransferReport(DateTime? datefrom, DateTime? dateto, int officeId, int employeeId,
           int? DepartmentId, int? ServiceTypeId, int? LevelId, int? DesignationId, int? TransferTypeId)
        {
            var p = new SqlParameter[9];
            p[0] = new SqlParameter("@fromdate", datefrom);
            p[1] = new SqlParameter("@todate", dateto);
            p[2] = new SqlParameter("@officeId", officeId);
            p[3] = new SqlParameter("@employeeId", employeeId);
            p[4] = new SqlParameter("@departmentId", DepartmentId);
            p[5] = new SqlParameter("@serviceTypeId", ServiceTypeId);
            p[6] = new SqlParameter("@levelId", LevelId);
            p[7] = new SqlParameter("@designationId", DesignationId);
            p[8] = new SqlParameter("@transferTypeId", TransferTypeId);
            var result = db.ExecuteScalarString(CommandType.StoredProcedure, "sp_RptAtt_Employee_Transfer", p);
            return result;
        }

        public object GetEmployeePunchDetailReport(DateTime? datefrom, DateTime? dateto, int officeId, int employeeId)
        {
            var p = new SqlParameter[4];
            p[0] = new SqlParameter("@fromdate", datefrom);
            p[1] = new SqlParameter("@todate", dateto);
            p[2] = new SqlParameter("@officeId", officeId);
            p[3] = new SqlParameter("@employeeId", employeeId);
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_RptAtt_EmployeePunchingDetail", p);
            return result;
        }

        public object GetEmployeeAttendanceSummaryReport(DateTime? datefrom, DateTime? dateto, int OfficeId, int EmployeeId,
            int? DepartmentId, int? ServiceTypeId, int? LevelId, int? DesignationId)
        {
            var p = new SqlParameter[8];
            p[0] = new SqlParameter("@fromDate", datefrom);
            p[1] = new SqlParameter("@toDate", dateto);
            p[2] = new SqlParameter("@officeId", OfficeId);
            p[3] = new SqlParameter("@employeeId", EmployeeId);
            p[4] = new SqlParameter("@departmentId", DepartmentId);
            p[5] = new SqlParameter("@serviceTypeId", ServiceTypeId);
            p[6] = new SqlParameter("@levelId", LevelId);
            p[7] = new SqlParameter("@designationId", DesignationId);
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_RptAtt_EmployeeAttendanceSummary", p, 1000);
            return result;
        }

        public object GetMonthlySummaryReport(DateTime? datefrom, DateTime? dateto, int OfficeId, int EmployeeId,
            int? DepartmentId, int? ServiceTypeId, int? LevelId, int? DesignationId)
        {
            var p = new SqlParameter[8];
            p[0] = new SqlParameter("@fromDate", datefrom);
            p[1] = new SqlParameter("@toDate", dateto);
            p[2] = new SqlParameter("@officeId", OfficeId);
            p[3] = new SqlParameter("@employeeId", EmployeeId);
            p[4] = new SqlParameter("@departmentId", DepartmentId);
            p[5] = new SqlParameter("@serviceTypeId", ServiceTypeId);
            p[6] = new SqlParameter("@levelId", LevelId);
            p[7] = new SqlParameter("@designationId", DesignationId);
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_RptAtt_MonthlyAttendanceSummary", p, 1000);
            return result;
        }

        public object GetPostStructure()
        {
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_RptAtt_PostStructure");
            return result;
        }

        public object GetFieldOtherReport(DateTime? datefrom, DateTime? dateto, int OfficeId, int EmployeeId)
        {
            var p = new SqlParameter[4];
            p[0] = new SqlParameter("@fromDate", datefrom);
            p[1] = new SqlParameter("@toDate", dateto);
            p[2] = new SqlParameter("@officeId", OfficeId);
            p[3] = new SqlParameter("@employeeId", EmployeeId);
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_RptAtt_Field_Other", p);
            return result;
        }

        public object GetDashboardMain()
        {
            var p = new SqlParameter[1];
            p[0] = new SqlParameter("@userId", _sessionData.CurrentUser.Id);
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_DashboardMain", p);
            return result;
        }
        public object GetDashboardOfficeSpecific(int OfficeId)
        {
            var p = new SqlParameter[1];
            p[0] = new SqlParameter("@officeId", OfficeId);
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_DashboardOfficeSpecific", p);
            return result;
        }

        public object GetEmployeeDashboard(DateTime dateFrom, DateTime dateTo, int employeeId)
        {
            var p = new SqlParameter[3];
            p[0] = new SqlParameter("@dateFrom", dateFrom);
            p[1] = new SqlParameter("@dateTo", dateTo);
            p[2] = new SqlParameter("@employeeId", employeeId);
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_DashboardEmployee", p);
            return result;
        }
        public object GetEmployeeProfile()
        {
            var employeeId = _sessionData.CurrentUser.Id;
            var p = new SqlParameter[1];
            p[0] = new SqlParameter("@employeeId", employeeId);
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_Employee_Profile", p);
            return result;
        }

        public object GetEarlyInLateOutReport(DateTime? date, TimeSpan Time, int OfficeId, int InOut)
        {
            var p = new SqlParameter[4];
            p[0] = new SqlParameter("@date", date);
            p[1] = new SqlParameter("@time", Time);
            p[2] = new SqlParameter("@officeId", OfficeId);
            p[3] = new SqlParameter("@checkInOrCheckOut", InOut);
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_RptAtt_EarlyInLateOut", p);
            return result;
        }

        public object GetDutyRosterEmployeeAttendanceReport(DateTime? datefrom, DateTime? dateto, int officeId, int employeeId)
        {
            var p = new SqlParameter[4];
            p[0] = new SqlParameter("@fromdate", datefrom);
            p[1] = new SqlParameter("@todate", dateto);
            p[2] = new SqlParameter("@officeId", officeId);
            p[3] = new SqlParameter("@employeeId", employeeId);
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_RptAtt_DutyRosterEmployeeAttendance", p);
            return result;
        }

        public object GetLeaveAbsentOtherReport(DateTime? datefrom, DateTime? dateto, int officeId, int employeeId,
            int? DepartmentId, int? ServiceTypeId, int? LevelId, int? DesignationId)
        {
            var p = new SqlParameter[8];
            p[0] = new SqlParameter("@fromdate", datefrom);
            p[1] = new SqlParameter("@todate", dateto);
            p[2] = new SqlParameter("@officeId", officeId);
            p[3] = new SqlParameter("@departmentId", DepartmentId);
            p[4] = new SqlParameter("@serviceTypeId", ServiceTypeId);
            p[5] = new SqlParameter("@levelId", LevelId);
            p[6] = new SqlParameter("@designationId", DesignationId);
            p[7] = new SqlParameter("@employeeId", employeeId);
            var result = db.ExecuteScalarString(CommandType.StoredProcedure, "sp_RptAtt_LeaveAbsent_Other", p);
            return result;
        }

        #region Attendance Remark
        public object SaveAttendanceRemarks(DateTime? _Date, int EmployeeNo, string Comment, int InOutMode)
        {
            var userId = _sessionData.CurrentUser.Id;
            var p = new SqlParameter[5];
            p[0] = new SqlParameter("@date", _Date);
            p[1] = new SqlParameter("@employeeNo", EmployeeNo);
            p[2] = new SqlParameter("@comment", Comment);
            p[3] = new SqlParameter("@inoutmode", InOutMode);
            p[4] = new SqlParameter("@userId", userId);
            var result = db.ExecuteNonQuery(CommandType.StoredProcedure, "sp_AttendanceRemarks_Save", p);
            return result;
        }
        #endregion

        public object GetTrainingReport(int FiscalYearId, int DepartmentId, int TrainingId)
        {
            var p = new SqlParameter[3];
            p[0] = new SqlParameter("@fiscalYearId", FiscalYearId);
            p[1] = new SqlParameter("@departmentId", DepartmentId);
            p[2] = new SqlParameter("@trainingId", TrainingId);
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_RptAtt_Training", p);
            return result;
        }

        public object GetEmployeeDutyRosterShiftsReport(int OfficeId, string fromDate, string toDate, int? DepartmentId, int? ServiceTypeId, int? LevelId, int? DesignationId)
        {
            var _fromdate = DateHelper.GetDate(fromDate);
            var _toDate = DateHelper.GetDate(toDate);
            if (_fromdate == null || _toDate == null)
            {
                return new DbResponse() { HasError = true, Message = "From Date and To Date are required!" };
            }
            else if (_toDate.Value < _fromdate.Value)
            {
                return new DbResponse() { HasError = true, Message = "From Date cannot be greater then To Date! " };
            }
            else if ((_toDate.Value - _fromdate.Value).TotalDays > 32)
            {
                return new DbResponse() { HasError = true, Message = "Date range cannot be greater then 32 days!" };
            }

            var p = new SqlParameter[7];
            p[0] = new SqlParameter("officeId", OfficeId);
            p[1] = new SqlParameter("fromDate", _fromdate);
            p[2] = new SqlParameter("toDate", _toDate);
            p[3] = new SqlParameter("@departmentId", DepartmentId);
            p[4] = new SqlParameter("@serviceTypeId", ServiceTypeId);
            p[5] = new SqlParameter("@levelId", LevelId);
            p[6] = new SqlParameter("@designationId", DesignationId);
            return db.ExecuteScalar(CommandType.StoredProcedure, "sp_RptAtt_LoadEmployeeDutyRoasterShift", p);
        }

        public object GetDutyRosterDailyAttendanceReport(int ServiceTypeId, int DesignationId, int LevelId, DateTime? _date,
            int OfficeId, int DepartmentId, int EmployeeId, int StatusId)
        {
            var p = new SqlParameter[8];
            p[0] = new SqlParameter("@date", _date);
            p[1] = new SqlParameter("@officeId", OfficeId);
            p[2] = new SqlParameter("@employeeId", EmployeeId);
            p[3] = new SqlParameter("@StatusId", StatusId);
            p[4] = new SqlParameter("@departmentId", DepartmentId);
            p[5] = new SqlParameter("@serviceTypeId", ServiceTypeId);
            p[6] = new SqlParameter("@levelId", LevelId);
            p[7] = new SqlParameter("@designationId", DesignationId);
            var result = db.ExecuteScalarString(CommandType.StoredProcedure, "sp_RptAtt_DutyRosterDailyAttendance", p);
            return result;
        }
        public object GetDeviceTimeReport(DateTime? date, int OfficeId, int DeviceId, TimeSpan FromTime, TimeSpan ToTime)
        {
            var p = new SqlParameter[5];
            p[0] = new SqlParameter("@date", date);
            p[1] = new SqlParameter("@officeId", OfficeId);
            p[2] = new SqlParameter("@deviceId", DeviceId);
            p[3] = new SqlParameter("@fromTime", FromTime);
            p[4] = new SqlParameter("@toTime", ToTime);
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_RptAtt_DeviceTimeAttendance", p);
            return result;
        }

        public object GetTotalEmployeeAsPerServiceTypeGenderReport(DateTime? date, int OfficeId)
        {
            var p = new SqlParameter[2];
            p[0] = new SqlParameter("@date", date);
            p[1] = new SqlParameter("@officeId", OfficeId);
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_RptAtt_TotalEmployeeServiceTypeGender", p);
            return result;
        }

        public object GetTotalEmployeeAsPerDepartmentGenderReport(DateTime? date, int OfficeId)
        {
            var p = new SqlParameter[2];
            p[0] = new SqlParameter("@date", date);
            p[1] = new SqlParameter("@officeId", OfficeId);
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_RptAtt_TotalEmployeeDepartmentGender", p);
            return result;
        }
        public object GetTotalEmployeeAsPerOfficeGenderReport(DateTime? date, int OfficeId)
        {
            var p = new SqlParameter[2];
            p[0] = new SqlParameter("@date", date);
            p[1] = new SqlParameter("@officeId", OfficeId);
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_RptAtt_TotalEmployeeOfficeGender", p);
            return result;
        }

        public object GetVisitMLPOtherReport(DateTime? datefrom, DateTime? dateto, int officeId, int employeeId,
            int? DepartmentId, int? ServiceTypeId, int? LevelId, int? DesignationId)
        {
            var p = new SqlParameter[8];
            p[0] = new SqlParameter("@fromdate", datefrom);
            p[1] = new SqlParameter("@todate", dateto);
            p[2] = new SqlParameter("@officeId", officeId);
            p[3] = new SqlParameter("@departmentId", DepartmentId);
            p[4] = new SqlParameter("@serviceTypeId", ServiceTypeId);
            p[5] = new SqlParameter("@levelId", LevelId);
            p[6] = new SqlParameter("@designationId", DesignationId);
            p[7] = new SqlParameter("@employeeId", employeeId);
            var result = db.ExecuteScalarString(CommandType.StoredProcedure, "sp_RptAtt_VisitMLP_Other", p);
            return result;
        }
        public object GetVisitDetailOtherReport(DateTime? datefrom, DateTime? dateto, int officeId, int employeeId)
        {
            var p = new SqlParameter[4];
            p[0] = new SqlParameter("@fromdate", datefrom);
            p[1] = new SqlParameter("@todate", dateto);
            p[2] = new SqlParameter("@officeId", officeId);
            p[3] = new SqlParameter("@employeeId", employeeId);
            var result = db.ExecuteScalarString(CommandType.StoredProcedure, "sp_VisitInformationDetails_Get", p);
            return result;
        }
        public object GetFieldVisitDetailOtherReport(DateTime? datefrom, DateTime? dateto, int officeId, int employeeId)
        {
            var p = new SqlParameter[4];
            p[0] = new SqlParameter("@fromdate", datefrom);
            p[1] = new SqlParameter("@todate", dateto);
            p[2] = new SqlParameter("@officeId", officeId);
            p[3] = new SqlParameter("@employeeId", employeeId);
            var result = db.ExecuteScalarString(CommandType.StoredProcedure, "sp_FieldVisitInformationDetails_Get", p);
            return result;
        }
        public object GetLeaveDetailOtherReport(DateTime? datefrom, DateTime? dateto, int officeId, int employeeId)
        {
            var p = new SqlParameter[4];
            p[0] = new SqlParameter("@fromdate", datefrom);
            p[1] = new SqlParameter("@todate", dateto);
            p[2] = new SqlParameter("@officeId", officeId);
            p[3] = new SqlParameter("@employeeId", employeeId);
            var result = db.ExecuteScalarString(CommandType.StoredProcedure, "sp_LeaveInformationDetails_Get", p);
            return result;
        }

        public object GetNepalSambat()
        {
            var result = db.ExecuteScalarString(CommandType.Text, "select Ns from NepalSambat where[Date] = convert(date, getdate())");
            return result;
        }

        public object GetWord(int num)
        {
            var p = new SqlParameter[1];
            p[0] = new SqlParameter("@num", num);
            var result = db.ExecuteScalarString(CommandType.Text, "SELECT dbo.NumberToWord_np(@num) AS WordInNepali", p);
            return result;
        }

        public object GetEmployeeWithRoles(string rolesList)
        {
            var p = new SqlParameter[1];
            p[0] = new SqlParameter("@rolesList", rolesList);
            string query = @"
                    select Isnull((
                        SELECT e.*
                        FROM Employee e
                        CROSS APPLY OPENJSON(e.Role) AS er
                        WHERE er.[value] IN (SELECT value FROM OPENJSON(@rolesList))
                        FOR JSON PATH, INCLUDE_NULL_VALUES), '[]') AS [Data]";
            var result = db.ExecuteScalarString(CommandType.Text, query, p);
            return result;
        }

        public object GetEmployeeOffice(int employeeId)
        {
            var p = new SqlParameter[1];
            p[0] = new SqlParameter("@employeeId", employeeId);
            string query = @"
                    select(
                        select
                        eo.Id, eo.EmployeeId, eo.LevelId, eo.DesignationId,
                        o.Name as OfficeName,
                        o.Address as OfficeAddress,
                        d.Name as DepartmentName,
                        l.Name as LevelName,
                        de.Name as DesignationName,
                        s.Name as ServiceName 
                        from EmployeeOffice as eo
                        Inner join Office as o on eo.OfficeId = o.Id
                        inner join Department as d on eo.DepartmentId = d.Id
                        inner join [Level] as l on eo.LevelId = l.Id
                        inner join Designation as de on eo.DesignationId = de.Id
                        inner join ServiceType as s on eo.ServiceTypeId = s.Id
                        where EmployeeId=@employeeId FOR JSON PATH, INCLUDE_NULL_VALUES
	                ) AS [Data]
                ";
            var result = db.ExecuteScalarString(CommandType.Text, query, p);
            return result;
        }

        public object GetMonthlyDetailReportForEmployee(int officeId, int employeeId, DateTime? datefrom, DateTime? dateto)
        {
            var p = new SqlParameter[]
            {
                new SqlParameter("@fromDate", datefrom),
                new SqlParameter("@toDate", dateto),
                new SqlParameter("@employeeId", employeeId),
                new SqlParameter("@officeId", officeId)
            };
            var result = db.ExecuteDataTable(CommandType.StoredProcedure, "sp_RptAtt_MonthlyAttendanceDetail", p);
            return result;
        }
    }
}
