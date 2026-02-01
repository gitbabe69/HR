namespace ErpSystem
{
    public class LoginUser
    {
        public int Id { get; set; }
        public string UserName { get; set; }
        public string Name { get; set; }
        public string Photo { get; set; }
        public bool IsAdmin { get; set; }
        public bool IsStatic { get; set; }
        public int Modules { get; set; }
        public int OfficeId { get; set; }

        public string OfficeName { get; set; }

        public int? ProvinceId { get; set; }

        public string CurrentEmployeeDesignation { get; set; }
    }
}
