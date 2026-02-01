using System;
using DevExpress.Xpo;

namespace Hrm.Models
{
    public class DutyRoster
    {
        public int EmployeeId { get; set; }
        public DateTime Date { get; set; }
        public int Shift { get; set; }
        public bool IsDayOff { get; set; } = false;
    }

    public class DayOffs
    {
        public int EmployeeId { get; set; }
        public DateTime Date { get; set; }
    }

}