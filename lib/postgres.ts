import { drizzle } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'
import { userFavorites } from './schemas/favorites.sql'

const postgresUrl = process.env.GCP_POSTGRES_URL
  ? process.env.GCP_POSTGRES_URL
  : (() => {
      throw new Error('GCP_POSTGRES_URL is not defined')
    })()
console.log(postgresUrl)
const pool = new Pool({
  connectionString: postgresUrl,
  ssl: true 
})

export const db = drizzle(pool, {
  schema: {
    ...userFavorites
  }
}) 
