using System;
using System.Collections.Generic;
using System.Text;
using Helper;
using System.ComponentModel.DataAnnotations.Schema;

namespace Hrm.Models
{
    public class GeneralSetting
    {
        public int Id { get; set; }
        public bool IsHolidayIncluded { get; set; }
        public bool IsWeekdayOffIncluded { get; set; }
        public bool IsFieldVisitTimeIncluded { get; set; }
        public int RetirePersonAge { get; set; }
        public int RetireServiceAge { get; set; }
        public int AppReqtDayLimit { get; set; }
        public string CompanyLogo { get; set; }
        public string Title { get; set; }
        public string Subtitle1 { get; set; }
        public string Subtitle2 { get; set; }
        public string Subtitle3 { get; set; }
        public string BackupLocation { get; set; }

        public decimal MaxOTHoursInNormalday { get; set; }
        public decimal MaxOTHoursInHoliday { get; set; }
        public decimal MinExtraHourForOT { get; set; }

    }
}
