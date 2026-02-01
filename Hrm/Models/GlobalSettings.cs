using System;
using System.Collections.Generic;
using System.Text;

namespace Hrm.Models
{
    public class GlobalSettings
    {
        public bool IsLeaveAsPerServiceType { get; set; }
        public bool LeaveCalculationAsPerAttendance { get; set; }
        public bool IsDarbandiApplicable { get; set; }
        public bool IsFieldVisitApplicationApplicable { get; set; }
        public bool IsPISReportApplicable { get; set; }
        public bool IsMultiOfficePunchApplicable { get; set; }
        public bool IsVisitApplicationAsPunchApplicable { get; set; }
        public bool IsVisitApplicationPreviousYear { get; set; }
        public bool IsOneStepApprovalApplicable { get; set; }
        public bool IsOfficeWiseRecommendApprovedApplicable { get; set; }
        public bool IsDutyRosterOfficeApplicable { get; set; }
        public bool IsHeadDepartmentApplicable { get; set; }
        public bool IsMultiOfficeForOfficeAdminApplicable { get; set; }
        public bool IsEmailNotificationApplicable { get; set; }
        public bool IsSMSNotificationApplicable { get; set; }
        public bool IsLeaveAndVisitPrintApplicable { get; set; }
        public bool IsSMSLeaveNotificationApplicable { get; set; }
        public bool IsSMSVisitNotificationApplicable { get; set; }
        public bool IsSMSFieldVisitNotificationApplicable { get; set; }
        public bool IsSMSForgetEntryNotificationApplicable { get; set; }
        public bool IsEmailLeaveNotificationApplicable { get; set; }
        public bool IsEmailVisitNotificationApplicable { get; set; }
        public bool IsEmailFieldVisitNotificationApplicable { get; set; }
        public bool IsEmailForgetEntryNotificationApplicable { get; set; }
        public bool IsRamanaApplicable { get; set; }
        public bool IsLeaveAsPerHolidayAttendance { get; set; }
        public bool IsPunchAsPerShiftTime { get; set; }
        public bool IsApplicationRequestManualMiti { get; set; }
        public bool IsApplicationReqtDayLimitApplicable { get; set; }
        public bool IsApplicationReqtFileCompulsory { get; set; }
        public bool IsRptWorkingHourSummaryApplicable { get; set; }
        public bool IsApplicationFileCompulsory { get; set; }
        public bool IsCAOApplicable { get; set; }

        public bool IsMotivationPracticeApplicable { get; set; }

        public bool IsOvertimeApplicable { get; set; }
        public bool IsSummerWinterLeaveApplied { get; set; }
        public bool PrintDateInVisitApplicationReport { get; set; }

    }
}
