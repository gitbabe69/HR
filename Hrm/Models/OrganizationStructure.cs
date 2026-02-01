using System;
using System.Collections.Generic;
using System.Text;

namespace Hrm.Models
{
    public class OrganizationStructure
    {
        public int Id { get; set; }
        public int LevelId { get; set; }
        public int DesignationId { get; set; }
        public int? DarbandiServiceId { get; set; }
        public int? DarbandiGroupId { get; set; }
        public int PostCount { get; set; }
    }
}
