using Helper;
using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations.Schema;

namespace Hrm.Models
{
    public class Holiday
    {
        public int Id { get; set; }
        [TitleCase]
        public string Title { get; set; }
        [NotMapped]
        public List<int> ProvinceId { get; set; }
        [NotMapped]
        public List<int> OfficeId { get; set; }
        [NotMapped]
        public List<int> DepartmentId { get; set; }
        public string Alias { get; set; }
        [NotMapped]
        public string FromDate { get; set; }
        [NotMapped]
        public string ToDate { get; set; }
        public string ApplyTo { get; set; }
        [NotMapped]
        public List<int> ReligionId { get; set; }
        [NotMapped]
        public List<int> CasteId { get; set; }

        public bool IsImpaired { get; set; }
        public bool IsSummerWinterLeave { get; set; }
        public bool IsHalfDay { get; set; }

    }
}
