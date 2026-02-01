using Helper;
using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text;

namespace Hrm.Models
{
    public class EmployeeOffice
    {
        public int Id { get; set; }
        public int EmployeeId { get; set; }
        [NotMapped]
        public string DecisionDate { get; set; }
        [NotMapped]
        public string ServiceDate { get; set; }
        public int? OfficeId { get; set; } = null;
        public int? DepartmentId { get; set; } = null;
        public int? LevelId { get; set; } = null;
        public int? DesignationId { get; set; } = null;
        public int? ServiceTypeId { get; set; } = null;
        public int? DarbandiServiceId { get; set; } = null;
        public int? DarbandiGroupId { get; set; } = null;
        public string OfficeName { get; set; }
        public string DepartmentName { get; set; }
        public string LevelName { get; set; }
        public string DesignationName { get; set; }
        public string ServiceTypeName { get; set; }
        public string DarbandiServiceName { get; set; }
        public string DarbandiGroupName { get; set; }
        public int RollNo { get; set; }
        public string Remarks { get; set; }
        public int? EventId { get; set; }
        public int? TransferId { get; set; } = null;
        [NotMapped]
        public bool IsSummerWinterLeaveApplied { get; set; }
        public int? EmployeeTypeId { get; set; } = null;
        [NotMapped]
        public bool MotivationAllowanceEnabled { get; set; }
        [NotMapped]
        public bool OTEnabled { get; set; }
        [NotMapped]
        public bool OneTimeAttendance { get; set; }
        public List<int?> Shift { get; set; }

    }
}
