using System;
using System.Collections.Generic;
using System.Text;
using System.ComponentModel.DataAnnotations.Schema;

namespace Hrm.Models
{
    public class FieldApplication
    {
        public int Id { get; set; }
        public int EmployeeId { get; set; }
        //public int OfficeId { get; set; }
        //[NotMapped]
        //public int DocumentNo { get; set; }
        //[NotMapped]
        //public string DisplayDocNo { get; set; }
        [NotMapped]
        public string FieldDate { get; set; }
        public TimeSpan TimeFrom { get; set; }
        public TimeSpan TimeTo { get; set; }
        public string Subject { get; set; }
        public string Remarks { get; set; }
        public int? RecommendBy { get; set; }
        public int? RecommendStatus { get; set; }
        [NotMapped]
        public string RecommendDate { get; set; }
        public string RecommendRemarks { get; set; }
        public int? ApprovedBy { get; set; }
        public int? ApprovedStatus { get; set; }
        [NotMapped]
        public string ApprovedDate { get; set; }
        public string ApprovedRemarks { get; set; }
        public string Attachment { get; set; }
        public string NotifyTitle { get; set; }
    }
}
