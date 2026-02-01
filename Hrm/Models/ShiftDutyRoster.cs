using Helper;
using System;
using System.Collections.Generic;
using System.Text;

namespace Hrm.Models
{
    public class ShiftDutyRoster
    {
        public int Id { get; set; }
        [TitleCase]
        public string Name { get; set; }
        public TimeSpan Start { get; set; }
        public TimeSpan End { get; set; }
        public bool IsNight { get; set; }
        public int LateIn { get; set; }
        public int EarlyOut { get; set; }
        public string Days { get; set; }
    }
}
