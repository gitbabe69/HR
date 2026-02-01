namespace Admin.Models
{
    public abstract class AdminBase
    {
        protected AdminDatabase db;
        public AdminBase(AdminDatabase database)
        {
            db = database;
        }
    }
}
