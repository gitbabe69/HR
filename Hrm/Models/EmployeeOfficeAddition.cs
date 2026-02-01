using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations.Schema;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Hrm.Models
{
    public class EmployeeOfficeAddition
    {
        public int Id { get; set; }
        public int EmployeeId { get; set; }
        public DateTime DecisionDate { get; set; }
        public DateTime ServiceDate { get; set; }
        public int? OfficeId { get; set; } = null;
        [NotMapped]
        public string OfficeName { get; set; }
        public int? DepartmentId { get; set; } = null;
        [NotMapped]
        public string DepartmentName { get; set; }
        public int? LevelId { get; set; } = null;
        [NotMapped]
        public string LevelName { get; set; }
        public int? DesignationId { get; set; } = null;
        [NotMapped]
        public string DesignationName { get; set; }
        public int? ServiceTypeId { get; set; } = null;
        [NotMapped]
        public string ServiceName { get; set; }
        public int? DarbandiServiceId { get; set; } = null;
        public int? DarbandiGroupId { get; set; } = null;
        public int CreatedBy { get; set; }
        public DateTime CreatedDate { get; set; }
        public int ModifiedBy { get; set; }
        public DateTime ModifiedDate { get; set; }
    }
}
