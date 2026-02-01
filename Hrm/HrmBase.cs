namespace Hrm
{
    public abstract class HrmBase
    {
        protected HrmDatabase db;
        public HrmBase(HrmDatabase database)
        {
            db = database;
        }
    }
}
