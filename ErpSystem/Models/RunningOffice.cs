using System.Data;
namespace ErpSystem
{
    public class RunningOffice : SystemBase
    {
        public RunningOffice(SystemDatabase db): base(db)
        {

        }

        public int Id { get; set; }
        public string Name { get; set; }
        public string Address { get; set; }
        public string Title { get; set; }
        public string Subtitle1 { get; set; }
        public string Subtitle2 { get; set; }
        public string Subtitle3 { get; set; }
        public string Phone { get; set; }
        public string Website { get; set; }
        public string Email { get; set; }

        public RunningOffice Get()
        {
            var q = "Select Top 1 * From Office;";
            var ro = db.ExecuteDataTable(CommandType.Text, q).Rows[0];
            Id = ro.Field<int>("Id");
            Name = ro.Field<string>("Name");
            Address = ro.Field<string>("Address");
            Title = ro.Field<string>("Title");
            Subtitle1 = ro.Field<string>("Subtitle1");
            Subtitle2 = ro.Field<string>("Subtitle2");
            Subtitle3 = ro.Field<string>("Subtitle3");
            Website = ro.Field<string>("Website");
            Email = ro.Field<string>("Email");
            return this;
        }
    }
}
