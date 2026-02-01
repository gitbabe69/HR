using System;
using System.Collections.Generic;
using System.Text;

namespace Hrm.Models
{
    public class EmailData
    {
        public int Id { get; set; }
        public int? LAId { get; set; }
        public int? VAId { get; set; }
        public int? FEId { get; set; }
        public int? FAId { get; set; }
        public bool ForNotify { get; set; }
        public bool ForRecommend { get; set; }
        public bool ForApproved { get; set; }
        public int NotificationTo { get; set; }
        public int NotificationBy { get; set; }
        public DateTime NotificationDate { get; set; }
        public int NotificationStatus { get; set; }
        public string Title { get; set; }
        public string Description { get; set; }

        //public string LAAttachment { get; set; }
        //public string VAAttachment { get; set; }
        //public string FEAttachment { get; set; }
        //public string FAAttachment { get; set; }
        //public string RecRemarks { get; set; }
        //public string RedirectURL { get; set; }       
        //public bool IsRead { get; set; }
        //public bool IsSeen { get; set; }       
        //public int Status { get; set; }
        //public string OfficeName { get; set; }
        //public string EmployeeName { get; set; }
        //public string TypeName { get; set; }
    }
}
