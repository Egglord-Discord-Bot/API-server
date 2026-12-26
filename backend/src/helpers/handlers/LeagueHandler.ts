import type { LOLSummoner, LolActiveGame, ValidRegions } from '@/types/games/LeagueOfLegends';
import { LolAccount } from '@/types/games/LeagueOfLegends';
import CacheHandler from './CacheHandler';
import axios from 'axios';

interface LeagueHandlerProps {
  token: string
}

export default class LeagueHandler extends CacheHandler<LolAccount> {
	public token: string;
	constructor({ token }: LeagueHandlerProps) {
		super();
		this.token = token;
	}

	/**
    * Function for summoner by region and username
    * @param {ValidRegions} region The region the summoner is from
    * @param {string} username The username of summoner
  */
	async getSummonerByUsername(region: ValidRegions, username: string) {
		const { data } = await axios.get<LOLSummoner>(`https://${region}.api.riotgames.com/lol/summoner/v4/summoners/by-name/${username}`, {
			headers: {
				'X-Riot-Token': `${this.token}`,
			},
		});
		return data;
	}

	/**
    * Function for getting the current game the summoner is in, if they are playing one
    * @param {validRegions} region The region the summoner is from
    * @param {string} summonerId The ID of the summoner
  */
	async getActiveGameByUsername(region: ValidRegions, summonerId: string) {
		const { data } = await axios.get<LolActiveGame>(`https://${region}.api.riotgames.com/lol/spectator/v4/active-games/by-summoner/${summonerId}`, {
			headers: {
				'X-Riot-Token': `${this.token}`,
			},
		});
		return data;
	}

	/**
    * Create a clean object based on information given
    * @param {LOLSummoner} summoner The information of a summoner
    * @param {?LolActiveGame} activeGame The information of the current game if there is one
  */
	createAccount(summoner: LOLSummoner, activeGame?: LolActiveGame) {
		return new LolAccount(summoner, activeGame);
	}
}
