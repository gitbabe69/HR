using Helper;
using System.ComponentModel.DataAnnotations;

namespace Hrm.Models
{
    public class Department
    {
        public int Id { get; set; }
        public int? ParentId { get; set; }
        [TitleCase]
        public string Name { get; set; }
        public string Alias { get; set; }
        public int DisplayOrder { get; set; }
    }
}
