using Helper;
using System;
using System.Collections.Generic;
using System.Text;

namespace Hrm.Models
{
    public class LeaveType
    {
        public int Id { get; set; }
        [TitleCase]
        public string Name { get; set; }
        public string Alias { get; set; }
        public decimal DefaultValue { get; set; }
        public int MaximumLimit { get; set; }
        public bool IsTransferable { get; set; }
        public bool IncludeWeekDay { get; set; }
        public bool IncludeHoliday { get; set; }
        public bool IsCalculateAsPerAttendance { get; set; }
        public bool IsCalculateAsPerDRNightShift { get; set; }
        public bool IsCalculateAsPerHolidayAttendance { get; set; }
        public int? CollapseAfterDayCount { get; set; }
        public bool IsTotalAbsentApplicable { get; set; }
        public bool IsSummerWinterLeave { get; set; }
        public int ApplyTo { get; set; }
        public int DisplayOrder { get; set; }
    }
}
