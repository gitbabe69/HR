using System;
using System.Collections.Generic;
using System.Text;
using Helper;
using System.ComponentModel.DataAnnotations.Schema;

namespace Hrm.Models
{
    public class ForgetEntryApplication
    {
        public int Id { get; set; }
        public int EmployeeId { get; set; }
        //public int OfficeId { get; set; }
        //[NotMapped]
        //public int DocumentNo { get; set; }
        //[NotMapped]
        //public string DisplayDocNo { get; set; }
        public int CheckType { get; set; }
        [NotMapped]
        public string ForgotDate { get; set; }
        public string Subject { get; set; }
        public string Remarks { get; set; }
        public int RecommendBy { get; set; }
        public int RecommendStatus { get; set; }
        public int ApprovedBy { get; set; }
        public int ApprovedStatus { get; set; }
        [NotMapped]
        public string ApprovedDate { get; set; }
        public TimeSpan ForgotTime { get; set; }
        public string NotifyTitle { get; set; }
        public string Attachment { get; set; }

    }
}
