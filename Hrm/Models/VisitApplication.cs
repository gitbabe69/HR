using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text;

namespace Hrm.Models
{
    public class VisitApplication
    {
        public int Id { get; set; }
        public int EmployeeId { get; set; }
        //public int OfficeId { get; set; }
        //[NotMapped]
        //public int DocumentNo { get; set; }
        //[NotMapped]
        //public string DisplayDocNo { get; set; }
        public int VisitTypeId { get; set; }
        public string VisitArea { get; set; }
        
        public string VisitPlace { get; set; }
        //public int VisitVehicle { get; set; }

        [NotMapped]
        public List<int> VisitVehicle { get; set; }
        public string VisitVehicleOther { get; set; }

        [NotMapped]
        public string DateFrom { get; set; }
        [NotMapped]
        public string DateTo { get; set; }
        public string Subject { get; set; }
        public string Remarks { get; set; }
        public int RecommendBy { get; set; }
        public int? RecommendStatus { get; set; }
        [NotMapped]
        public string RecommendDate { get; set; }
        public int ApprovedBy { get; set; }
        public int ApprovedStatus { get; set; }
        [NotMapped]
        public string ApprovedDate { get; set; }
        public string NotifyTitle { get; set; }
        public string Attachment { get; set; }
    }
}
