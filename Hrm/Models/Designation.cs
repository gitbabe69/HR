using Helper;

namespace Hrm.Models
{
    public class Designation
    {
        public int Id { get; set; }
        public int LevelId { get; set; }
        [TitleCase]
        public string Name { get; set; }
        public string Alias { get; set; }
        public int DisplayOrder { get; set; }
    }
}
