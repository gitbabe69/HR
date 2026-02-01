using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text;

namespace Hrm.Models
{
    public class Office
    {
        public int Id { get; set; }
        public string Name { get; set; }
        public string Alias { get; set; }
        public string Title { get; set; }
        public string Subtitle1 { get; set; }
        public string Subtitle2 { get; set; }
        public string Subtitle3 { get; set; }
        public int ProvinceId { get; set; }
        public int DistrictId { get; set; }
        public int LocalBodyId { get; set; }
        public string Address { get; set; }
        [NotMapped]
        public List<int?> shift { get; set; }
        public string Phone { get; set; }
        public string Website { get; set; }
        public string Email { get; set; }
        public string Code { get; set; }
        public decimal MaxOTHoursInNormalday { get; set; }
        public decimal MaxOTHoursInHoliday { get; set; }
        public decimal MinExtraHourForOT { get; set; }

        public int DisplayOrder { get; set; }
        public bool IsEmployeeMultiPunchAllow { get; set; }
        public bool IsEmployeeDutyRosterAllow { get; set; }

        public string RptRecommender { get; set; }
        public string RptRecommenderPost { get; set; }
        public string RptApprover { get; set; }
        public int ParentOfficeId { get; set; }
        public string RptApproverPost { get; set; }
        [NotMapped]
        public List<int?> Departments { get; set; }
    }
}
