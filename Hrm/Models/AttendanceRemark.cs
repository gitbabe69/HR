using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text;

namespace Hrm.Models
{
    public class AttendanceRemark
    {
        public int Id { get; set; }
        public int EmployeeId { get; set; }
        [NotMapped]
        public string AttendanceDate { get; set; }
        public int InOutMode { get; set; }
        public string Remarks { get; set; }
        public int CreatedBy { get; set; }

    }
}
