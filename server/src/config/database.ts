import { MongoClient, Db, ServerApiVersion } from 'mongodb';

class Database {
  private client: MongoClient | null = null;
  private db: Db | null = null;
  
  async connect(): Promise<void> {
    try {
      const uri = process.env.MONGODB_URI || "mongodb+srv://natashatowletech:ePDTB7WVYlPbldUK@workcircle.vh0ahuq.mongodb.net/?retryWrites=true&w=majority&appName=WorkCircle";
      
      // Create a MongoClient with a MongoClientOptions object to set the Stable API version
      this.client = new MongoClient(uri, {
        serverApi: {
          version: ServerApiVersion.v1,
          strict: true,
          deprecationErrors: true,
        },
        writeConcern: { w: 'majority', j: true },
        readConcern: { level: 'majority' }
      });
      
      // Connect the client to the server
      await this.client.connect();
      
      // Send a ping to confirm a successful connection
      await this.client.db("admin").command({ ping: 1 });
      console.log("Pinged your deployment. You successfully connected to MongoDB!");
      
      // Use the existing database name to avoid case conflicts
      const dbName = 'workcircle';
      this.db = this.client.db(dbName);
      
      console.log('Connected to MongoDB successfully');
    } catch (error) {
      console.error('MongoDB connection error:', error);
      throw error;
    }
  }

  async disconnect(): Promise<void> {
    if (this.client) {
      await this.client.close();
      this.client = null;
      this.db = null;
      console.log('Disconnected from MongoDB');
    }
  }

  getDb(): Db {
    if (!this.db) {
      throw new Error('Database not connected. Call connect() first.');
    }
    return this.db;
  }

  async createIndexes(): Promise<void> {
    const db = this.getDb();
    
    try {
      // Users collection indexes
      await db.collection('users').createIndex({ email: 1 }, { unique: true });
      
      // Profiles collection indexes
      await db.collection('profiles').createIndex({ user_id: 1 }, { unique: true });
      await db.collection('profiles').createIndex({ role: 1 });
      
      // Job circles collection indexes
      await db.collection('job_circles').createIndex({ contractor_id: 1 });
      await db.collection('job_circles').createIndex({ status: 1 });
      await db.collection('job_circles').createIndex({ created_at: -1 });
      
      // Job applications collection indexes
      await db.collection('job_applications').createIndex({ job_circle_id: 1 });
      await db.collection('job_applications').createIndex({ laborer_id: 1 });
      await db.collection('job_applications').createIndex({ status: 1 });
      
      console.log('Database indexes created successfully');
    } catch (error) {
      console.error('Error creating indexes:', error);
    }
  }
}

export const database = new Database();