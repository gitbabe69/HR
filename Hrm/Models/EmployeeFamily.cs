using Helper;
using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text;

namespace Hrm.Models
{
    public class EmployeeFamily
    {
        public int Id { get;set;}
        public int EmployeeId { get;set;}
        [TitleCase]
        public string Name { get;set;}
        public string Sex { get;set;}
        public int RelationId { get;set;}
        public string Dob { get;set;}
        [NotMapped]
        public int? QualificationId { get;set;}
        public string OtherDetail { get;set;}
        public string ContactNo { get; set; }
        public bool IsEmergency { get; set; }
    }
}
