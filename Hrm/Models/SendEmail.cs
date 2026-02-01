using System;
using System.Collections.Generic;
using System.Text;

namespace Hrm.Models
{
    public class SendEmail
    {
        public string Email { get; set; }
        public string EmployeeName { get; set; }
        public DateTime LaDateFrom { get; set; }
        public DateTime LaDateTo { get; set; }
        public DateTime VaDateFrom { get; set; }
        public DateTime VaDateTo { get; set; }
        public DateTime FeForgotDate { get; set; }
        public TimeSpan FeForgotTime { get; set; }
        public DateTime FaFieldDate { get; set; }
        public  TimeSpan FaTimeFrom { get; set; }
        public TimeSpan FaTimeTo { get; set; }  
        public string MobileNo { get; set; }
        public string NotificationToMobileNo { get; set; }
        public string NotificationToEmail { get; set; }
        public int NotificationStatus { get; set; }
        public bool ForRecommend { get; set; }
        public bool ForApproved { get; set; }
        public string LeaveTypeName { get; set; }
        public string VisitTypeName { get; set; }
    }
}
