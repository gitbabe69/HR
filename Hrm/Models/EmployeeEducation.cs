using Helper;
using System;
using System.Collections.Generic;
using System.Text;

namespace Hrm.Models
{
    public class EmployeeEducation
    {
        public int Id { get; set; }
        public int EmployeeId { get; set; }
        public int QualificationId { get; set; }
        public string Facalty { get; set; }
        public string Institution { get; set; }
        public int CountryId { get; set; }
        public string CompletionYear { get; set; }
        public int DivisionId { get; set; }
    }
}
