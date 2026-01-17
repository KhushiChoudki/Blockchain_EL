import { supabase } from './supabaseClient';

export const simulationStore = {
    // Fetch all credentials from Supabase
    async fetchAll() {
        const { data, error } = await supabase
            .from('simulation_credentials')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) {
            console.error('Error fetching simulation credentials:', error);
            return [];
        }
        return data.map(item => ({
            ...item,
            dataHash: item.data_hash, // Normalize for Frontend
            txHash: item.tx_hash,
            blockNumber: item.block_number,
            voters: item.voters || [],
            timestamp: new Date(item.created_at).getTime()
        }));
    },

    // Upsert a credential (create or update)
    async upsert(credential) {
        // Prepare for DB (JSONB handling)
        const dbReady = {
            id: credential.id,
            issuer: credential.issuer,
            student_name: credential.student_name,
            course_name: credential.course_name,
            data_hash: credential.data_hash || credential.dataHash,
            finalized: credential.finalized,
            status: credential.status,
            voters: credential.voters || [],
            tx_hash: credential.tx_hash || credential.txHash,
            block_number: credential.block_number || credential.blockNumber
        };

        const { error } = await supabase
            .from('simulation_credentials')
            .upsert(dbReady);

        if (error) {
            console.error('Error upserting simulation credential:', error);
            throw error;
        }
    },

    // Subscribe to real-time updates
    subscribe(callback) {
        const channel = supabase
            .channel('schema-db-changes')
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'simulation_credentials'
                },
                (payload) => {
                    console.log('Simulation Change received!', payload);
                    callback(); // Trigger a re-fetch or manual merge
                }
            )
            .subscribe();

        return () => supabase.removeChannel(channel);
    },

    // Validator Stats Methods
    async fetchValidator(address) {
        if (!address) return { rep: 0, st: 0 };
        const { data, error } = await supabase
            .from('validator_stats')
            .select('*')
            .eq('address', address.toLowerCase())
            .single();

        if (error && error.code !== 'PGRST116') { // PGRST116 is "no rows"
            console.error('Error fetching validator stats:', error);
        }

        return data || { address: address.toLowerCase(), reputation: 100, stake: 500 };
    },

    async updateReputation(address, change) {
        const stats = await this.fetchValidator(address);
        const newRep = Math.max(0, Number(stats.reputation) + change);

        const { error } = await supabase
            .from('validator_stats')
            .upsert({
                address: address.toLowerCase(),
                reputation: newRep,
                updated_at: new Date().toISOString()
            });

        if (error) console.error('Error updating reputation:', error);
    }
};
