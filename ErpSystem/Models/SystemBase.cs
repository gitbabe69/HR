namespace ErpSystem
{
    public abstract class SystemBase 
    {
        protected SystemDatabase db;
        public SystemBase(SystemDatabase _db)
        {
            this.db = _db;
        }
    }
}
