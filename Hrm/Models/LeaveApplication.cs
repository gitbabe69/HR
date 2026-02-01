using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text;

namespace Hrm.Models
{
    public class LeaveApplication
    {
        public int Id { get; set; }
        public int EmployeeId { get; set; }
        //public int OfficeId { get; set; }
        //[NotMapped]
        //public int DocumentNo { get; set; }
        //[NotMapped]
        //public string DisplayDocNo { get; set; }
        public int LeaveTypeId { get; set; }
        public string Subject { get; set; }
        public string Remarks { get; set; }
        [NotMapped]
        public DateTime DateFrom { get; set; }
        [NotMapped]
        public DateTime DateTo { get; set; }
        [NotMapped]
        public decimal TotalDays { get; set; }
        public bool IsHalfDay { get; set; }
        public int RecommendBy { get; set; }
        public int? RecommendStatus { get; set; }
        [NotMapped]
        public string RecommendDate { get; set; }
        [NotMapped]
        public string RecommendRemarks { get; set; }
        public int ApprovedBy { get; set; }
        public int ApprovedStatus { get; set; }
        [NotMapped]
        public string ApprovedDate { get; set; }
        [NotMapped]
        public string ApprovedRemarks { get; set; }
        public string NotifyTitle { get; set; }
        public string Attachment { get; set; }
        
        public bool IsLeaveAppacceptByExec { get; set; }
    }
}
